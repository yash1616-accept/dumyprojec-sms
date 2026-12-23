# CSE Student Portal (Second Year)

A client-side student management portal built with HTML, CSS, JavaScript, Chart.js, and `localStorage`, tailored for second-year Computer Science & Engineering cohorts (Semesters 3 and 4).

## Modules

- **Landing Page (`index.html`)**: Project overview with a live `localStorage` cohort snapshot, second-year CS curriculum breakdown, and quick entry points to sign in or explore the dashboard.
- **Sign In (`login.html`)**: Portal authentication (`admin` / `admin`) with quick credential fill.
- **Overview (`dashboard.html`)**: Cohort KPIs (enrolled count, daily attendance, mean score/SGPA, shortage alerts), specialization track chart, cumulative attendance chart, subject-wise averages, top academic standing, and attendance watchlist.
- **Students (`students.html`)**: Add, view, edit, and remove student records (`CS24xxx`), filter by section and semester, sort alphabetically, link GitHub handles, and export rosters to CSV.
- **Attendance (`attendance.html`)**: Date-based roll call with section/semester filtering, bulk present/absent toggles, and cumulative attendance percentage tracking against a configurable threshold (default 75%).
- **Grades & SGPA (`marks.html`)**: Automatic course labels for Semester 3 (`CS301`–`CS305`) and Semester 4 (`CS401`–`CS405`), live 10-point SGPA calculation, per-subject backlog detection, and printable grade cards.
- **Settings (`settings.html`)**: Configure department name, term label, attendance threshold, and passing marks; reset sample data; export or import full JSON backups.

## Running Locally

Open `index.html` in a browser or serve the directory with any static file server (for example `python -m http.server 8000`).

Demo credentials: `admin` / `admin`. Sample second-year CS records are seeded automatically on first load.
