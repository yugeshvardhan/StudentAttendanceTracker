# 📋 Attendance Pro

A full-stack student attendance management system with an **Attendance Coach** that tells teachers who is at risk and how to recover.

**Live demo:** _add your Render link here_

## Features
- Secure login (JWT + bcrypt-hashed passwords), protected API routes
- Add and delete students; mark Present/Absent for any date; bulk "mark all present"
- Dashboard with stats, attendance bar chart and low-attendance warnings
- **Attendance Coach** (per student):
  - Safe-leave calculator: how many more classes can be missed and stay above the target %
  - Recovery plan: consecutive classes needed to get back to the target
  - Weekday pattern detection (e.g. frequent Monday absences)
  - One-click parent message
- Export Summary and Full-log CSV (opens in Excel), printable reports
- Dark mode, adjustable target %, mobile-friendly layout

## Tech stack
React 18 · Node.js · Express 5 · MongoDB + Mongoose · JWT · bcryptjs

## Screenshots
_Add 3-4 screenshots here: Dashboard, Attendance, Insights, dark mode._

## Run locally
```bash
git clone <your-repo-url>
cd <repo>
npm install
cp .env.example .env     # then edit JWT_SECRET
node server.js           # open http://localhost:3000
```
Create the first account once (works only while no user exists):
```bash
curl -X POST http://localhost:3000/api/setup -H "Content-Type: application/json" \
  -d '{"username":"teacher","password":"yourpassword"}'
```

## API overview
| Method | Route | Purpose |
|---|---|---|
| POST | /api/login | Get a JWT |
| GET/POST | /api/students | List / add students |
| DELETE | /api/students/:id | Remove a student |
| POST | /api/attendance | Mark one student for a date |
| POST | /api/attendance/bulk | Mark many students |
| GET | /api/absentees?date= | Who was absent on a date |

## How the Coach works
With P present and T total recorded days, target ratio R:
- Safe leave = floor(P / R − T)
- Recovery = ceil((R·T − P) / (1 − R))

## Future ideas
QR-code check-in, parent email alerts, multiple classes/teachers.
