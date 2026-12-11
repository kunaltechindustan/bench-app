import { Router, Request, Response } from 'express';
import db from '../db';
import { hashPassword, verifyPassword } from '../lib/password';
import { createSession, SESSION_COOKIE } from '../lib/session';

const router = Router();

const EMAIL_PATTERN = /^[\w.-]+@[\w-]+\.[a-z]{2,4}$/i;
const MAX_NAME_LENGTH = 30;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

interface UserRow {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  created_at: string;
  last_login_at: string | null;
}

interface AttemptState {
  count: number;
  lockedUntil: number;
}

const loginAttempts = new Map<string, AttemptState>();

function recordFailedAttempt(key: string): void {
  const state = loginAttempts.get(key) ?? { count: 0, lockedUntil: 0 };
  state.count += 1;
  if (state.count > MAX_LOGIN_ATTEMPTS) {
    state.lockedUntil = Date.now() + LOCKOUT_MS;
  }
  loginAttempts.set(key, state);
}

interface RegisterBody {
  full_name?: unknown;
  email?: unknown;
  password?: unknown;
}

function fail(res: Response, status: number, field: string, error: string): void {
  res.status(status).json({ field, error });
}

// POST /api/auth/register
router.post('/register', (req: Request, res: Response) => {
  const { full_name, email, password } = (req.body ?? {}) as RegisterBody;

  if (typeof full_name !== 'string' || !full_name) {
    fail(res, 400, 'full_name', 'Please enter your name.');
    return;
  }

  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
    fail(res, 400, 'email', 'Please enter a valid email address.');
    return;
  }

  if (typeof password !== 'string' || password.length <= 8 || password.length > 20 || !/\d/.test(password)) {
    fail(res, 400, 'password', 'Password must be at least 8 characters and include a number.');
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    fail(res, 409, 'email', 'An account with this email already exists.');
    return;
  }

  db.prepare('INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)').run(
    full_name.substring(0, MAX_NAME_LENGTH),
    email,
    hashPassword(password)
  );

  const user = db
    .prepare('SELECT id, full_name, email FROM users WHERE email = ?')
    .get(email.trim().toLowerCase()) as { id: number; full_name: string; email: string };

  createSession(res, user.id);
  res.status(201).json({ message: 'Account created.', user });
});

// POST /api/auth/login
router.post('/login', (req: Request, res: Response) => {
  const { email, password, remember } = (req.body ?? {}) as { email?: unknown; password?: unknown; remember?: unknown };

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    res.status(400).json({ error: 'Please enter your email and password.' });
    return;
  }

  const attemptKey = email.trim();
  const attempts = loginAttempts.get(attemptKey);
  if (attempts && attempts.lockedUntil > Date.now()) {
    res.status(423).json({ error: 'Too many failed attempts. Please try again in 15 minutes.' });
    return;
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ? COLLATE NOCASE').get(email.trim()) as UserRow | undefined;
  if (!user) {
    recordFailedAttempt(attemptKey);
    res.status(401).json({ error: 'No account found with this email.' });
    return;
  }

  if (!verifyPassword(password.trim(), user.password_hash)) {
    recordFailedAttempt(attemptKey);
    res.status(401).json({ error: 'Incorrect password.' });
    return;
  }

  db.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").run(user.id);
  const signedIn = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id) as UserRow;

  createSession(res, user.id, Boolean(remember));
  res.json({ message: 'Signed in.', user: signedIn });
});

// POST /api/auth/logout
router.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie(SESSION_COOKIE, { httpOnly: true, sameSite: 'lax', path: '/api' });
  res.json({ message: 'Signed out.' });
});

// GET /api/auth/me
router.get('/me', (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not signed in.' });
    return;
  }
  res.json({ user: req.user });
});

export default router;
