// Local mock backend for development without real credentials. Accepts ANY login.
import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';

const PORT = 4000;
const app = express();
app.use(cors());
app.use(express.json());

const api = express.Router();

api.post('/auth/login', (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
  res.json({ token: 'mock-token-' + Date.now() });
});

// everything below requires a Bearer token, like the real backend
api.use((req, res, next) => {
  if (!req.headers.authorization) return res.status(401).json({ message: 'Missing Authorization header' });
  next();
});

const HOUR = 3600e3;
const hourly = (from, to, fn) => {
  const out = [];
  for (let t = Math.floor(from / HOUR) * HOUR; t <= to; t += HOUR) out.push({ time: t, ...fn(t) });
  return out;
};
const range = (b) => {
  const to = Date.parse(b?.toUtc) || Date.now();
  const from = Date.parse(b?.fromUtc) || to - 24 * HOUR;
  return { from, to: Math.min(to, Date.now()) };
};
const wave = (t, base, amp) => Math.round(base + amp * Math.sin(t / HOUR / 3));

api.get('/sites', (req, res) => res.json([{ siteId: 'mock-site-1', name: 'Dubai Mall', city: 'Dubai', country: 'UAE', timezone: 'Asia/Dubai' }]));
api.post('/analytics/footfall', (req, res) => res.json({ footfall: 1840 }));
api.post('/analytics/dwell', (req, res) => res.json({ avgDwellMinutes: 17.5 }));
api.post('/analytics/occupancy', (req, res) => {
  const { from, to } = range(req.body);
  res.json({ data: hourly(from, to, (t) => ({ count: wave(t, 120, 80) })) });
});
api.post('/analytics/demographics', (req, res) => {
  const { from, to } = range(req.body);
  res.json({ data: hourly(from, to, (t) => ({ male: wave(t, 60, 30), female: wave(t, 50, 25) })) });
});

const names = ['Aarav', 'Diya', 'Rohan', 'Meera', 'Kabir', 'Anaya', 'Vivaan', 'Isha', 'Arjun', 'Sara'];
const ALL = Array.from({ length: 87 }, (_, i) => {
  const exit = Date.now() - i * 7 * 60e3;
  const dwell = 5 + ((i * 7) % 40);
  return {
    id: String(i + 1),
    name: names[i % names.length] + ' ' + (i + 1),
    gender: i % 2 ? 'Female' : 'Male',
    entryTime: new Date(exit - dwell * 60e3).toISOString(),
    exitTime: new Date(exit).toISOString(),
    dwellMinutes: dwell,
  };
});
api.post('/analytics/entry-exit', (req, res) => {
  const page = Number(req.body?.pageNumber ?? 1);
  const pageSize = Number(req.body?.pageSize ?? 10);
  const start = Math.max(0, (page - 1) * pageSize);
  res.json({
    records: ALL.slice(start, start + pageSize),
    totalRecords: ALL.length,
    totalPages: Math.ceil(ALL.length / pageSize),
  });
});

app.use('/api', api);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
let live = 120;
setInterval(() => {
  live = Math.max(0, live + Math.round((Math.random() - 0.5) * 10));
  io.emit('live_occupancy', { count: live });
}, 2000);
setInterval(() => {
  io.emit('alert', {
    action: Math.random() > 0.5 ? 'entry' : 'exit',
    zone: ['Lobby', 'Food Court', 'Gate A'][Math.floor(Math.random() * 3)],
    site: 'Main Mall',
    severity: ['info', 'warning', 'critical'][Math.floor(Math.random() * 3)],
  });
}, 5000);

server.listen(PORT, () => console.log(`Mock backend running at http://localhost:${PORT}`));
