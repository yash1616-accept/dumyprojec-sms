# Smart Student Management System (2nd Year CS Edition)

A responsive, zero-dependency web application built with **HTML5**, **CSS3**, **Vanilla JavaScript (ES6+)**, **Chart.js**, and **LocalStorage**—tailored specifically for **2nd-year Computer Science (Semester 3 & Semester 4)** cohorts.

## Key Features

- **Overview Dashboard (`dashboard.html`)**: Live KPIs (Total CS Students with Sem 3/4 breakdown, Present Today, Class Average & SGPA, and Attendance Alerts), quick student search dropdown, interactive Chart.js visualizations (CS Track Distribution, Attendance Ratio, Core CS Subject Averages), Top Performers leaderboard, and Attendance Shortage Watchlist.
- **CS Student Directory (`students.html`)**: Full CRUD with collision-free roll number generation (`CS24xxx`), section (`CSE-A`, `CSE-B`, `CSE-C`, `AI-DS`), semester (`Sem 3`/`Sem 4` focus), specialization track, GitHub handle linking, multi-filter search, sorting, profile modal, and RFC-4180 CSV export.
- **Attendance & 75% Rule Alerts (`attendance.html`)**: Date-wise attendance marking with search/section/semester filtering (preserving hidden rows on save), bulk mark visible present/absent actions, and real-time cumulative attendance percentage tracking against the configurable 75% eligibility rule.
- **Marks, 10-Point SGPA & Printable Transcripts (`marks.html`)**: Dynamic 2nd-year CS core curriculum labels (`CS301`–`CS305` for Sem 3, `CS401`–`CS405` for Sem 4), live total/percentage/SGPA/grade calculation, per-subject backlog detection, and printable semester grade cards.
- **Settings & JSON Backup (`settings.html`)**: Configure department name, academic term, attendance threshold, and passing marks; load/reset sample 2nd-year CS data; export/import full JSON backups; and inspect the 2nd-year CS curriculum reference.
- **Light/Dark Theme & Mobile Navigation**: Persistent Light/Dark mode across all pages and responsive mobile sidebar drawer.

## Quick Start

1. Open `index.html` in any modern browser (or serve the folder with a local static server such as VS Code Live Server or `python -m http.server 8000`).
2. Sign in with the demo credentials:
   - **Username:** `admin`
   - **Password:** `admin`
3. Sample 2nd-year CS students, 5 days of attendance, and subject marks are automatically seeded on first launch. See [learn.md](learn.md) for architecture and data structure details.
