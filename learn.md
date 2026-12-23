# Smart Student Management System (2nd Year CS Edition) — Architecture Guide

Welcome to the documentation for **SmartSMS (2nd Year CS Edition)**. This guide explains the architecture, data structures, core modules, and engineering design choices used in the project.

## Introduction

SmartSMS is a responsive, client-side web application tailored to managing **2nd-year Computer Science (Semester 3 & Semester 4)** cohorts. It helps faculty and student coordinators manage student profiles, track daily attendance with **75% eligibility alerts**, evaluate core CS subjects using a **10-point SGPA** scale with backlog detection, and generate printable semester transcripts.

## Technology Stack

- **HTML5**: Semantic multi-page structure (`index.html`, `dashboard.html`, `students.html`, `attendance.html`, `marks.html`, `settings.html`).
- **CSS3 (Vanilla)**: Custom properties (`:root` / `[data-theme="dark"]`) for Light/Dark theming, Glassmorphism on the login card, Flexbox, CSS Grid, responsive mobile sidebar drawer, and `@media print` transcript support.
- **JavaScript (Vanilla ES6+)**: Modular per-page scripts backed by a shared core (`js/app.js`) with `escapeHtml()` sanitization and event delegation.
- **LocalStorage API**: Persistent browser storage with JSON export/import backup support.
- **Chart.js**: Interactive bar, doughnut, and line charts on the dashboard that adapt dynamically to Light/Dark theme changes.

## Architecture & Data Structures

### 1. Storage Schema (`localStorage`)
| Key | Data Structure | Purpose |
| :--- | :--- | :--- |
| `students` | Array of student objects | Stores `id`, `name`, `email`, `department`, `section`, `semester`, `track`, `github`, `phone` |
| `attendance_data` | Nested Hash Map `{ [date]: { [studentId]: boolean } }` | $O(1)$ lookup per `(date, studentId)` pair |
| `marks_data` | Hash Map `{ [studentId]: MarksRecord }` | Stores `sub1`–`sub5`, `total`, `percent`, `sgpa`, `grade`, `failedSubjects` |
| `sms_settings` | Config object | Department name, term label, `attendanceThreshold` (default `75`), `passingMarks` (default `40`) |
| `theme` | String (`'light'` \| `'dark'`) | Persists UI color theme |

### 2. Core Modules
- `js/app.js`: Shared `Store` wrapper, `CS_CURRICULUM` (`CS301`–`CS305` for Sem 3 and `CS401`–`CS405` for Sem 4), `calculateGradeAndSgpa()`, `getStudentAttendanceStats()`, collision-free `generateId()`, `seedDemoData()`, `escapeHtml()`, mobile sidebar toggle, theme management, and toast notifications.
- `js/students.js`: ID-based CRUD (safe under active filters/sorting), cascade cleanup of attendance/marks on delete, GitHub profile link rendering, and RFC-4180 escaped CSV export.
- `js/attendance.js`: Maintains an in-memory `draftDayMap` per date so filtering/searching never overwrites hidden students when saving, plus live cumulative attendance % and shortage badges.
- `js/marks.js`: Dynamically switches subject labels based on the selected student's semester, computes 10-point SGPA + per-subject backlog status on the fly, and renders a printable marksheet modal.
- `js/settings.js`: Policy configuration, sample data reset, full JSON backup export/import with validation, and curriculum reference.

---
*Built for 2nd-Year Computer Science academic project evaluation.*
