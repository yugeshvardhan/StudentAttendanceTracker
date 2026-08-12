const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Database Connection
mongoose.connect('mongodb://localhost:27017/attendanceDB')
    .then(() => console.log("Connected to MongoDB 🍃"))
    .catch(err => console.error("Database connection failed:", err));

// 2. Student Schema
const Student = mongoose.model('Student', new mongoose.Schema({
    student_id: String,
    name: String,
    total_absences: { type: Number, default: 0 },
    history: [String] 
}));

// 2b. User Schema (for login)
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'replace_this_with_a_long_random_string_later'; // move to .env before deploying

const User = mongoose.model('User', new mongoose.Schema({
    username: String,
    passwordHash: String
}));

// Middleware: blocks the request unless a valid token is attached
function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization; // expects "Bearer <token>"
    if (!authHeader) return res.status(401).json({ message: 'No token provided' });

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; // attach decoded info so routes can use it if needed
        next(); // token is valid, proceed to the actual route
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

// One-time setup route: creates your teacher account
// Call this ONCE (e.g. via Postman or a quick fetch), then don't use it again
app.post('/api/setup', async (req, res) => {
    const { username, password } = req.body;
    const existing = await User.findOne({ username });
    if (existing) return res.status(400).json({ message: 'User already exists' });

    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({ username, passwordHash });
    res.json({ message: 'Account created!' });
});

// Login: checks credentials, returns a JWT if correct
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: 'Invalid username or password' });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(401).json({ message: 'Invalid username or password' });

    const token = jwt.sign({ userId: user._id, username: user.username }, JWT_SECRET, { expiresIn: '2h' });
    res.json({ message: 'Login successful', token });
});

// 3. Serve Static Files from 'public'
app.use(express.static(path.join(__dirname, 'public')));

// 4. API Routes (protected)
app.get('/api/students', requireAuth, async (req, res) => {
    res.json(await Student.find());
});

// Get absentees for a specific date (?date=YYYY-MM-DD)
app.get('/api/absentees', requireAuth, async (req, res) => {
    const { date } = req.query;
    if (!date) return res.status(400).json({ message: 'Date is required' });

    const absentees = await Student.find({ history: date });
    res.json(absentees);
});

app.post('/api/attendance', requireAuth, async (req, res) => {
    const { id, status, date } = req.body;
    if (status === 'Absent') {
        await Student.findByIdAndUpdate(id, { 
            $inc: { total_absences: 1 },
            $push: { history: date } 
        });
    }
    res.json({ message: 'Updated' });
});

// Seed Data with Your Names
app.post('/api/seed', async (req, res) => {
    await Student.deleteMany({});
    await Student.insertMany([
        { student_id: "G0", name: "Yugesh", total_absences: 0, history: [] },
        { student_id: "J2", name: "Vara", total_absences: 0, history: [] },
        { student_id: "F3", name: "Akhil", total_absences: 0, history: [] },
        { student_id: "F9", name: "Aakash", total_absences: 0, history: [] },
        { student_id: "I5", name: "Sagar", total_absences: 0, history: [] }
    ]);
    res.json({ message: 'Names Updated!' });
});

// 5. The FINAL Fixed Route (No more PathError)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start the server
app.listen(3000, () => {
    console.log('------------------------------------');
    console.log(' SUCCESS: Server is running!');
    console.log(' Open: http://localhost:3000');
    console.log('------------------------------------');
});