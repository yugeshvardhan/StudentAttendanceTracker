# Attendance Pro - Student Attendance Tracker

A full-stack web application that helps teachers record daily attendance, track each student's percentage, and spot students at risk of falling below the required attendance target.

## Screenshots

### Dashboard

<img width="1592" height="836" alt="dashboard" src="https://github.com/user-attachments/assets/f6fef0ee-e1f8-4ebb-a6d1-60837933d000" />


### Mark Attendance

<img width="1563" height="798" alt="attendance" src="https://github.com/user-attachments/assets/c58f53b7-c1f9-489a-b712-6faf5b2d9cd9" />


### Manage Students

<img width="1567" height="811" alt="students" src="https://github.com/user-attachments/assets/90170910-1a07-48f1-8f51-21110e5384c8" />


### Student Insights

<img width="1551" height="822" alt="insights" src="https://github.com/user-attachments/assets/9a3e118e-3494-48dd-9335-e4faa9beb67f" />


## Features

- **Secure teacher login** using JWT authentication, with passwords hashed using bcrypt
- **Dashboard** showing total students, class days recorded, average attendance and the number of students below the target
- **Attendance by student** with colour-coded progress bars (green = safe, amber = close to the limit, red = below target)
- **Low attendance warnings** for students who fall under the target percentage
- **Mark attendance** for any date with Present / Absent buttons, plus a "Mark all unmarked as Present" shortcut
- **Student management**: add students with an ID and name, or delete them
- **Student insights** with attendance percentage, present/absent count, current present streak and absences by weekday
- **Safe-leave calculator** that shows how many more classes a student can miss and still stay above the target
- **Adjustable target** attendance percentage
- **Export** the summary or the full attendance log as CSV, and print reports
- **Dark mode**

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| Front end | HTML, CSS, JavaScript |
| Back end | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Other | CORS, dotenv, Git, GitHub |

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- MongoDB running locally, or a MongoDB Atlas connection string

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yugeshvardhan/YOUR-REPO-NAME.git
   cd YOUR-REPO-NAME
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the project root, using `.env.example` as a guide:
   ```
   MONGO_URI=mongodb://localhost:27017/attendanceDB
   JWT_SECRET=your_secret_key_here
   PORT=3000
   ```

4. Start the server:
   ```bash
   npm start
   ```

5. Open `http://localhost:3000` in your browser.

## Security Notes

- Passwords are never stored in plain text; they are hashed with bcrypt.
- Secrets are kept in the `.env` file, which is excluded from the repository through `.gitignore`.

## Future Improvements

- Role-based access for admins and teachers
- Email alerts for students with low attendance
- Deploy the app online with a live demo link

## Author

**Krishnaparthi Yugesh Vardhan**
[LinkedIn](https://linkedin.com/in/yugesh-vardhan) | [GitHub](https://github.com/yugeshvardhan) | yugeshvardhan32@gmail.com
