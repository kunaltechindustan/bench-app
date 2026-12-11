import { Router, Request, Response } from 'express';
import { requireAuth } from '../lib/session';

const router = Router();

// Sample data for the dashboard preview. Replaced by live figures later.
const sample = {
  month: 'December 2026',
  currency: 'USD',
  budget_cents: 150000,
  spent_cents: 108715,
  transaction_count: 7,
  by_category: [
    { category: 'Housing', amount_cents: 85000 },
    { category: 'Food', amount_cents: 15540 },
    { category: 'Utilities', amount_cents: 4375 },
    { category: 'Transport', amount_cents: 2000 },
    { category: 'Entertainment', amount_cents: 1800 },
  ],
  recent: [
    { spent_on: '2026-12-09', description: 'Groceries', category: 'Food', amount_cents: 5410 },
    { spent_on: '2026-12-08', description: 'Movie tickets', category: 'Entertainment', amount_cents: 1800 },
    { spent_on: '2026-12-06', description: 'Dinner with friends', category: 'Food', amount_cents: 3890 },
    { spent_on: '2026-12-05', description: 'Electricity bill', category: 'Utilities', amount_cents: 4375 },
    { spent_on: '2026-12-03', description: 'Metro card top-up', category: 'Transport', amount_cents: 2000 },
  ],
};

// GET /api/dashboard
router.get('/', requireAuth, (_req: Request, res: Response) => {
  res.json(sample);
});

export default router;
