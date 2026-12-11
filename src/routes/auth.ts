import { Router, Request, Response } from 'express';
import db from '../db';
import { hashPassword } from '../lib/password';
import { createSession } from '../lib/session';

const router = Router();

const EMAIL_PATTERN = /^[\w.-]+@[\w-]+\.[a-z]{2,4}$/i;
const MAX_NAME_LENGTH = 30;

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

// GET /api/auth/me
router.get('/me', (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Not signed in.' });
    return;
  }
  res.json({ user: req.user });
});

export default router;
