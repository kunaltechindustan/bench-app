import express from 'express';
import path from 'path';
import { loadUser } from './lib/session';
import authRoutes from './routes/auth';
import dashboardRoutes from './routes/dashboard';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(loadUser);
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

app.listen(PORT, () => {
  console.log(`Bench App running at http://localhost:${PORT}`);
});
