# Project Walkthrough for Panel Presentation

This file is a plain-language guide to help explain the project during a demo or viva.

## 1. What the Project Does

This is a browser-based student management portal built for **second-year Computer Science & Engineering (Semester 3 & Semester 4)** batches. It keeps track of student profiles, daily attendance, subject marks, SGPA, and printable grade cards without requiring a separate backend server.

## 2. Why It Fits Second-Year CS

- **Real Second-Year Subjects**:
  - **Semester 3**: Data Structures & Algorithms (`CS301`), Object-Oriented Programming (`CS302`), Discrete Mathematics (`CS303`), Digital Logic & COA (`CS304`), Operating Systems (`CS305`).
  - **Semester 4**: Database Management Systems (`CS401`), Design & Analysis of Algorithms (`CS402`), Computer Networks (`CS403`), Software Engineering (`CS404`), Theory of Computation (`CS405`).
- **Department Fields**: Tracks roll numbers (`CS24xxx`), sections (`CSE-A`, `CSE-B`, `CSE-C`, `AI-DS`), specialization tracks, and GitHub handles.
- **75% Attendance Check**: Calculates each student's overall attendance percentage across all recorded days and flags anyone below 75%.
- **10-Point SGPA & Backlogs**: Computes SGPA on a 10-point scale and checks every subject individually—if any one subject is below the passing mark (default `40`), the student is marked as having a backlog rather than passing on total average alone.

## 3. Technologies Used

- **HTML5 & CSS3**: Structures the six pages, supports light/dark themes using CSS variables, adapts to mobile screens, and formats grade cards for printing.
- **JavaScript (ES6+)**: Handles CRUD operations, search/filtering, SGPA calculation, and DOM updates using plain JS without external frameworks.
- **Chart.js**: Renders the specialization track bar chart, attendance doughnut chart, and subject average line chart on the overview page.
- **LocalStorage**: Saves all records locally in the browser so data persists across reloads.

## 4. Demo Flow (Page by Page)

1. **Landing Page (`index.html`)**: Introduces the portal with a live cohort snapshot pulled from `localStorage`, the Sem 3 & Sem 4 course list, and links to sign in or open the demo.
2. **Sign In (`login.html`)**: Enter `admin` / `admin` (or click **Fill credentials**). On first load, 8 sample students, 5 days of attendance, and marks are preloaded automatically.
2. **Overview (`dashboard.html`)**: Shows cohort totals, today's attendance, mean SGPA, shortage count, three charts, top academic performers, and the attendance watchlist. Typing in the top search bar lets you jump directly to a student.
3. **Students (`students.html`)**: Add, edit, view, or delete students, filter by section/semester, sort alphabetically, view a student's summary modal, or export the table to CSV.
4. **Attendance (`attendance.html`)**: Select a date, filter by section/semester, mark present/absent, and save. Cumulative attendance updates immediately alongside each student.
5. **Grades & SGPA (`marks.html`)**: Pick a student (course labels switch automatically between Sem 3 and Sem 4), enter marks out of 100 to see live Total, Percentage, SGPA, and Grade, and open **View** to print a grade card.
6. **Settings (`settings.html`)**: Adjust department name, attendance threshold, or passing marks; export/import a JSON backup; or reset sample data.

## 5. Questions the Panel Might Ask

- **Why use `localStorage` instead of MySQL or MongoDB?**
  We kept data storage inside a single `Store` wrapper in `js/app.js` so the app runs cleanly offline in any browser for demonstration. Because storage calls are isolated there, swapping `localStorage` for a REST API later requires changing only that layer.
- **How is attendance stored?**
  As a nested map `{ date: { studentId: true/false } }`, which gives direct O(1) lookup for a given date and roll number.
- **What happens if someone searches for one student on the Attendance page and clicks Save?**
  The page keeps the full day's state in memory (`draftDayMap`) while filtering the table, so saving never erases students who are currently hidden by a search or dropdown filter.
- **How are user inputs handled safely?**
  All dynamic text rendered into HTML is escaped with `escapeHtml()`, and edit/delete actions identify students by their unique roll number rather than filtered table row index.
