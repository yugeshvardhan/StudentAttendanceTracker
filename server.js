require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) { console.error('Missing JWT_SECRET in .env'); process.exit(1); }

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/attendanceDB')
  .then(() => console.log('Connected to MongoDB 🍃'))
  .catch(err => console.error('Database connection failed:', err));

const Student = mongoose.model('Student', new mongoose.Schema({
  student_id: String,
  name: String,
  total_absences: { type: Number, default: 0 },
  history: [String],        // dates marked Absent
  presentDates: [String]    // dates marked Present (needed for real attendance %)
}));
const User = mongoose.model('User', new mongoose.Schema({ username: String, passwordHash: String }));

function requireAuth(req, res, next) {
  const h = req.headers.authorization;
  if (!h) return res.status(401).json({ message: 'No token provided' });
  try { req.user = jwt.verify(h.split(' ')[1], JWT_SECRET); next(); }
  catch { res.status(401).json({ message: 'Invalid or expired token' }); }
}

// ---- Auth ----
app.post('/api/setup', async (req, res) => {
  if (await User.countDocuments() > 0) return res.status(403).json({ message: 'Setup already completed' });
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Username and password are required' });
  await User.create({ username, passwordHash: await bcrypt.hash(password, 10) });
  res.json({ message: 'Account created!' });
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    return res.status(401).json({ message: 'Invalid username or password' });
  const token = jwt.sign({ userId: user._id, username }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ message: 'Login successful', token });
});

app.use(express.static(path.join(__dirname, 'public')));

// ---- Students ----
app.get('/api/students', requireAuth, async (req, res) => res.json(await Student.find().sort({ student_id: 1 })));

app.post('/api/students', requireAuth, async (req, res) => {
  const student_id = (req.body.student_id || '').trim();
  const name = (req.body.name || '').trim();
  if (!student_id || !name) return res.status(400).json({ message: 'ID and name are required' });
  if (await Student.findOne({ student_id })) return res.status(400).json({ message: 'That ID already exists' });
  res.json(await Student.create({ student_id, name }));
});

app.delete('/api/students/:id', requireAuth, async (req, res) => {
  await Student.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

app.get('/api/absentees', requireAuth, async (req, res) => {
  if (!req.query.date) return res.status(400).json({ message: 'Date is required' });
  res.json(await Student.find({ history: req.query.date }));
});

// ---- Attendance (a date is either Present or Absent, never both) ----
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
async function applyMark(id, status, date) {
  const s = await Student.findById(id);
  if (!s) return;
  s.history = s.history.filter(d => d !== date);
  s.presentDates = (s.presentDates || []).filter(d => d !== date);
  (status === 'Absent' ? s.history : s.presentDates).push(date);
  s.total_absences = s.history.length;
  await s.save();
}

app.post('/api/attendance', requireAuth, async (req, res) => {
  const { id, status, date } = req.body;
  if (!id || !DATE_RE.test(date || '') || !['Present', 'Absent'].includes(status))
    return res.status(400).json({ message: 'Valid id, status and date are required' });
  await applyMark(id, status, date);
  res.json({ message: 'Updated' });
});

// Mark many at once: { date, records: [{ id, status }] }
app.post('/api/attendance/bulk', requireAuth, async (req, res) => {
  const { date, records } = req.body;
  if (!DATE_RE.test(date || '') || !Array.isArray(records)) return res.status(400).json({ message: 'Bad request' });
  for (const r of records) if (['Present', 'Absent'].includes(r.status)) await applyMark(r.id, r.status, date);
  res.json({ message: 'Updated' });
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// Always answer errors as JSON so the frontend never breaks
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ message: 'Server error' }); });

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('SUCCESS: Server running on port ' + PORT));