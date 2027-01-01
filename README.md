# 🚀 HireHustle
### Your Hustle. Your Progress. Your Future.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

A full-stack web application designed to simplify internship hunting,
placement preparation and career planning for students.

🌐 **[Live Demo](https://hirehustle-u9vb.onrender.com/)**

---

## 📌 Problem Statement

Students often struggle to manage internship applications, interview
schedules, coding practice and academic preparation across multiple
platforms.

HireHustle centralizes these activities into a single interactive
workspace, helping students stay organized, consistent and career-ready.

---

## ✨ Features

### 📊 Personalized Dashboard
- Real-time application statistics
- Preparation progress indicators
- Daily task management
- Activity heatmaps and streak tracking
- Upcoming deadlines and reminders

### 💼 Internship Application Tracker
- Add, edit, search and delete applications
- Track 8 recruitment stages
- Drag-and-drop Kanban board
- Table and card views
- Application status history
- CSV export

### 📚 Preparation Tracker
- Data Structures and Algorithms
- Core Computer Science subjects
- Technical projects
- Quantitative and logical aptitude
- Interview preparation
- Revision scheduling

### 🎯 Career Roadmap
- Role-specific learning roadmaps
- Customizable milestones
- Learning resources
- Progress tracking

### 📅 Productivity Tools
- Daily and weekly planner
- Pomodoro focus timer
- Interactive calendar
- Study session logging
- Recurring tasks

### 🎤 Interview Hub
- Interview scheduling
- Company-specific preparation checklists
- Technical and HR question bank
- Interview experience journal

### 🏆 Gamification
- Experience points (XP)
- Achievement badges
- Six progression levels
- Daily activity streaks

### 📈 Analytics
- Application conversion rates
- Weekly preparation trends
- Topic-wise performance
- Aptitude accuracy
- Weighted preparation score

---

## 🛠️ Technology Stack

| Category | Technologies |
|----------|-------------|
| Frontend | React.js, JavaScript, Vite |
| Styling | Tailwind CSS, CSS |
| Backend | Python, Flask |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | Session-based authentication |
| Data Visualization | Recharts |
| Animations | Framer Motion |
| Calendar | FullCalendar |
| Drag and Drop | dnd-kit |
| Deployment | Render |
| Database Hosting | Neon |
| Version Control | Git, GitHub |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Flask REST API]
    C --> D[SQLAlchemy ORM]
    D --> E[(Neon PostgreSQL)]
    C --> F[Authentication]
    C --> G[Progress Analytics]
    C --> H[Gamification Engine]
```

---

## 🗄️ Database Design

The deployed application uses 22 database tables, including migration
metadata, to manage interconnected application modules.

Key entities include:

- Users
- Applications
- Application History
- Preparation Topics
- Coding Problems
- Projects and Milestones
- Interview Records
- Study Logs
- Tasks and Events
- Notifications
- Achievements and XP

---

## 🔐 Security Features

- Password hashing
- CSRF protection
- Session-based authentication
- Environment-based credential management
- User-specific data isolation
- Input validation
- Login rate limiting

---

## ⚙️ Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/Aka220206/HireHustle.git
cd HireHustle/HireHustle
```

### 2. Create a virtual environment

```bash
python -m venv .venv
```

### 3. Activate the environment on Windows

```bash
.venv\Scripts\activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the application

```bash
python launch.py
```

Open the application at:

http://127.0.0.1:5000

The local application uses SQLite by default and includes a
prebuilt frontend.

### Frontend Development

```bash
cd frontend
npm install
npm run dev
```

---

## 🧪 Testing

- Backend API testing
- Authentication and authorization testing
- Database migration testing
- Preparation score calculations
- Browser-based integration testing
- Responsive layout testing

---

## 🔮 Future Enhancements

- AI-powered resume analysis
- Resume and job description matching
- Personalized AI career recommendations
- LeetCode and GitHub integration
- Google Calendar synchronization
- Email notifications
- Browser extension for saving internship listings

---

## 👩‍💻 Author

**Anshika Mishra**

B.Tech Computer Science and Engineering
(Artificial Intelligence & Data Science)

MIT World Peace University, Pune

[GitHub Profile](https://github.com/Aka220206)

---

⭐ If you find HireHustle useful, consider giving this repository a star!

**Built to make the internship hustle a little less chaotic.**
