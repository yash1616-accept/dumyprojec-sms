# Architecture Notes

This document summarizes the structure, storage schema, and design decisions behind the CSE Student Portal.

## Stack

- **HTML5 & CSS3**: Multi-page layout with CSS custom properties for light and dark themes, responsive drawer navigation on narrow viewports, and print rules (`@media print`) for grade cards.
- **Vanilla JavaScript (ES6+)**: Page-specific scripts backed by shared helpers in `js/app.js`.
- **Chart.js**: Bar, doughnut, and line charts on the overview page that re-render when the color theme changes.
- **LocalStorage**: Browser persistence with JSON export/import in `settings.html`.

## Storage Schema

| Key | Format | Purpose |
| :--- | :--- | :--- |
| `students` | Array of student objects | Stores `id`, `name`, `email`, `department`, `section`, `semester`, `track`, `github`, and `phone` |
| `attendance_data` | Nested map `{ [date]: { [studentId]: boolean } }` | Stores daily attendance for O(1) lookup by date and roll number |
| `marks_data` | Map `{ [studentId]: MarksRecord }` | Stores `sub1`–`sub5`, `total`, `percent`, `sgpa`, `grade`, and `failedSubjects` |
| `sms_settings` | Configuration object | Department name, term label, `attendanceThreshold` (default `75`), and `passingMarks` (default `40`) |
| `theme` | `'light' \| 'dark'` | Persists the selected color theme |

## Module Breakdown

- `js/app.js`: Shared `Store` helper, `CS_CURRICULUM` definitions, `calculateGradeAndSgpa()`, `getStudentAttendanceStats()`, collision-safe `generateId()`, `seedDemoData()`, `escapeHtml()`, and navigation/theme setup.
- `js/students.js`: Roll-number-based CRUD using event delegation (safe under active filters and sorting), cascade cleanup on deletion, and RFC-4180 CSV export.
- `js/attendance.js`: Keeps an in-memory `draftDayMap` for the selected session date so filtering or searching does not discard hidden rows when saving.
- `js/marks.js`: Updates course labels dynamically from the selected student's semester, computes SGPA and backlog counts on input, and renders printable grade cards.
- `js/settings.js`: Updates policy thresholds (recalculating stored grades when passing marks change), handles JSON backup export/import, and lists the second-year core courses.
