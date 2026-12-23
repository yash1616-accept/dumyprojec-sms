// CSE Academic Portal - Shared Store, Curriculum & UI Utilities

const STORAGE_KEYS = {
    STUDENTS: 'students',
    ATTENDANCE: 'attendance_data',
    MARKS: 'marks_data',
    SETTINGS: 'sms_settings',
    THEME: 'theme',
    INITIALIZED: 'sms_initialized'
};

const DEFAULT_SETTINGS = {
    institutionName: 'Department of Computer Science & Engineering',
    academicTerm: 'Second Year (Sem 3 & 4) · 2026-27',
    attendanceThreshold: 75,
    passingMarks: 40
};

const CS_CURRICULUM = {
    '3': [
        { key: 'sub1', code: 'CS301', name: 'Data Structures & Algorithms' },
        { key: 'sub2', code: 'CS302', name: 'Object-Oriented Programming' },
        { key: 'sub3', code: 'CS303', name: 'Discrete Mathematics' },
        { key: 'sub4', code: 'CS304', name: 'Digital Logic & COA' },
        { key: 'sub5', code: 'CS305', name: 'Operating Systems' }
    ],
    '4': [
        { key: 'sub1', code: 'CS401', name: 'Database Management Systems' },
        { key: 'sub2', code: 'CS402', name: 'Design & Analysis of Algorithms' },
        { key: 'sub3', code: 'CS403', name: 'Computer Networks' },
        { key: 'sub4', code: 'CS404', name: 'Software Engineering' },
        { key: 'sub5', code: 'CS405', name: 'Theory of Computation' }
    ],
    default: [
        { key: 'sub1', code: 'CS201', name: 'Data Structures' },
        { key: 'sub2', code: 'CS202', name: 'OOP (Java / C++)' },
        { key: 'sub3', code: 'CS203', name: 'Database Management' },
        { key: 'sub4', code: 'CS204', name: 'Operating Systems' },
        { key: 'sub5', code: 'CS205', name: 'Discrete Mathematics' }
    ]
};

const ICONS = {
    sun: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    eye: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    edit: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
    trash: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    file: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>',
    check: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    alert: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    x: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>'
};

function getSubjectsForSemester(semester) {
    return CS_CURRICULUM[String(semester)] || CS_CURRICULUM.default;
}

function readJSON(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

const Store = {
    getStudents: () => readJSON(STORAGE_KEYS.STUDENTS, []),
    saveStudents: (students) => writeJSON(STORAGE_KEYS.STUDENTS, students),
    getAttendance: () => readJSON(STORAGE_KEYS.ATTENDANCE, {}),
    saveAttendance: (data) => writeJSON(STORAGE_KEYS.ATTENDANCE, data),
    getMarks: () => readJSON(STORAGE_KEYS.MARKS, {}),
    saveMarks: (data) => writeJSON(STORAGE_KEYS.MARKS, data),
    getSettings: () => ({ ...DEFAULT_SETTINGS, ...readJSON(STORAGE_KEYS.SETTINGS, {}) }),
    saveSettings: (settings) => writeJSON(STORAGE_KEYS.SETTINGS, { ...DEFAULT_SETTINGS, ...settings })
};

function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function sanitizeGitHubHandle(handle) {
    if (!handle) return '';
    return String(handle).trim().replace(/^@/, '').replace(/[^a-zA-Z0-9-]/g, '');
}

function calculateGradeAndSgpa(scores, passingMarks = Store.getSettings().passingMarks) {
    const vals = [scores.sub1, scores.sub2, scores.sub3, scores.sub4, scores.sub5].map(v => Number(v) || 0);
    const total = vals.reduce((sum, v) => sum + v, 0);
    const percent = (total / 500) * 100;
    const failedSubjects = vals.filter(v => v < passingMarks).length;

    const toGradePoint = (mark) => {
        if (mark < passingMarks) return 0;
        if (mark >= 90) return 10;
        if (mark >= 80) return 9;
        if (mark >= 70) return 8;
        if (mark >= 60) return 7;
        if (mark >= 50) return 6;
        return 5;
    };

    const sgpa = vals.reduce((sum, v) => sum + toGradePoint(v), 0) / 5;

    let grade = 'Fail';
    if (failedSubjects === 0) {
        if (percent >= 90) grade = 'O';
        else if (percent >= 80) grade = 'A+';
        else if (percent >= 70) grade = 'A';
        else if (percent >= 60) grade = 'B+';
        else if (percent >= 50) grade = 'B';
        else grade = 'C';
    }

    return {
        total,
        percent,
        sgpa: Number(sgpa.toFixed(2)),
        grade,
        failedSubjects,
        hasBacklog: failedSubjects > 0
    };
}

function getStudentAttendanceStats(studentId, attendanceData = Store.getAttendance()) {
    let attended = 0;
    let totalDays = 0;

    Object.values(attendanceData).forEach(dayMap => {
        if (dayMap && Object.prototype.hasOwnProperty.call(dayMap, studentId)) {
            totalDays++;
            if (dayMap[studentId]) attended++;
        }
    });

    const percent = totalDays > 0 ? Math.round((attended / totalDays) * 100) : null;
    return { attended, totalDays, percent };
}

function generateId() {
    const students = Store.getStudents();
    const existingIds = new Set(students.map(s => s.id));
    let num = 24001 + students.length;
    while (existingIds.has(`CS${num}`)) {
        num++;
    }
    return `CS${num}`;
}

function seedDemoData(force = false) {
    if (!force && localStorage.getItem(STORAGE_KEYS.INITIALIZED)) {
        return false;
    }

    const sampleStudents = [
        { id: 'CS24001', name: 'Aarav Sharma', email: 'aarav.sharma@cs.edu', department: 'Computer Science', section: 'CSE-A', semester: '3', track: 'Systems & Core CS', github: 'aarav-codes', phone: '9876543210' },
        { id: 'CS24002', name: 'Priya Nair', email: 'priya.nair@cs.edu', department: 'Computer Science', section: 'CSE-A', semester: '3', track: 'AI & ML', github: 'priyanair-ml', phone: '9876543211' },
        { id: 'CS24003', name: 'Rohan Verma', email: 'rohan.verma@cs.edu', department: 'Computer Science', section: 'CSE-A', semester: '3', track: 'Full-Stack Web', github: 'rohanv-dev', phone: '9876543212' },
        { id: 'CS24004', name: 'Sneha Kulkarni', email: 'sneha.k@cs.edu', department: 'Computer Science', section: 'CSE-B', semester: '4', track: 'Cybersecurity', github: 'sneha-sec', phone: '9876543213' },
        { id: 'CS24005', name: 'Karthik Reddy', email: 'karthik.r@cs.edu', department: 'Computer Science', section: 'CSE-B', semester: '4', track: 'Competitive Programming', github: 'karthik-cp', phone: '9876543214' },
        { id: 'CS24006', name: 'Ananya Iyer', email: 'ananya.iyer@cs.edu', department: 'Computer Science', section: 'CSE-B', semester: '4', track: 'AI & ML', github: 'ananya-ai', phone: '9876543215' },
        { id: 'CS24007', name: 'Devansh Patel', email: 'devansh.p@cs.edu', department: 'Computer Science', section: 'CSE-A', semester: '3', track: 'Full-Stack Web', github: 'devansh-js', phone: '9876543216' },
        { id: 'CS24008', name: 'Meera Krishnan', email: 'meera.k@cs.edu', department: 'Computer Science', section: 'CSE-B', semester: '4', track: 'Systems & Core CS', github: 'meera-os', phone: '9876543217' }
    ];

    const getDateOffset = (daysAgo) => {
        const d = new Date();
        d.setDate(d.getDate() - daysAgo);
        return d.toISOString().split('T')[0];
    };

    const sampleAttendance = {
        [getDateOffset(4)]: { CS24001: true, CS24002: true, CS24003: false, CS24004: true, CS24005: true, CS24006: true, CS24007: false, CS24008: true },
        [getDateOffset(3)]: { CS24001: true, CS24002: true, CS24003: true, CS24004: true, CS24005: false, CS24006: true, CS24007: true, CS24008: true },
        [getDateOffset(2)]: { CS24001: true, CS24002: true, CS24003: false, CS24004: true, CS24005: true, CS24006: true, CS24007: true, CS24008: false },
        [getDateOffset(1)]: { CS24001: true, CS24002: false, CS24003: true, CS24004: true, CS24005: true, CS24006: true, CS24007: false, CS24008: true },
        [getDateOffset(0)]: { CS24001: true, CS24002: true, CS24003: false, CS24004: true, CS24005: true, CS24006: true, CS24007: true, CS24008: true }
    };

    const rawMarks = {
        CS24001: { sub1: 94, sub2: 88, sub3: 91, sub4: 85, sub5: 90 },
        CS24002: { sub1: 92, sub2: 95, sub3: 89, sub4: 87, sub5: 91 },
        CS24003: { sub1: 68, sub2: 74, sub3: 36, sub4: 65, sub5: 70 },
        CS24004: { sub1: 86, sub2: 84, sub3: 90, sub4: 82, sub5: 88 },
        CS24005: { sub1: 97, sub2: 96, sub3: 85, sub4: 81, sub5: 93 },
        CS24006: { sub1: 88, sub2: 90, sub3: 84, sub4: 89, sub5: 86 },
        CS24007: { sub1: 72, sub2: 78, sub3: 64, sub4: 69, sub5: 71 },
        CS24008: { sub1: 85, sub2: 87, sub3: 88, sub4: 84, sub5: 90 }
    };

    const sampleMarks = {};
    Object.entries(rawMarks).forEach(([id, scores]) => {
        sampleMarks[id] = {
            ...scores,
            ...calculateGradeAndSgpa(scores, DEFAULT_SETTINGS.passingMarks)
        };
    });

    Store.saveStudents(sampleStudents);
    Store.saveAttendance(sampleAttendance);
    Store.saveMarks(sampleMarks);
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
        Store.saveSettings(DEFAULT_SETTINGS);
    }
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    return true;
}

document.addEventListener('DOMContentLoaded', () => {
    seedDemoData(false);
    initTheme();
    setupToastContainer();
    initMobileSidebar();
    initLogoutButtons();
});

function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);

    const themeToggles = document.querySelectorAll('.theme-toggle');
    themeToggles.forEach(toggle => {
        updateThemeIcon(toggle, savedTheme);
        toggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
            themeToggles.forEach(t => updateThemeIcon(t, newTheme));
            window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: newTheme } }));
        });
    });
}

function updateThemeIcon(btn, theme) {
    btn.innerHTML = theme === 'dark' ? ICONS.sun : ICONS.moon;
}

function initMobileSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const toggleBtn = document.getElementById('mobileMenuBtn');
    if (!sidebar || !toggleBtn) return;

    let backdrop = document.querySelector('.sidebar-backdrop');
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.className = 'sidebar-backdrop';
        document.body.appendChild(backdrop);
    }

    const closeSidebar = () => {
        sidebar.classList.remove('show');
        backdrop.classList.remove('show');
    };

    toggleBtn.addEventListener('click', () => {
        const isOpen = sidebar.classList.toggle('show');
        backdrop.classList.toggle('show', isOpen);
    });

    backdrop.addEventListener('click', closeSidebar);
}

function initLogoutButtons() {
    document.querySelectorAll('.logout-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            sessionStorage.removeItem('sms_logged_in');
        });
    });
}

function setupToastContainer() {
    if (!document.getElementById('toast-container')) {
        const container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = ICONS.check;
    if (type === 'error') icon = ICONS.x;
    if (type === 'warning') icon = ICONS.alert;

    toast.innerHTML = `
        <div class="toast-icon">${icon}</div>
        <div class="toast-message">${escapeHtml(message)}</div>
    `;

    container.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 220);
    }, 2800);
}

window.STORAGE_KEYS = STORAGE_KEYS;
window.DEFAULT_SETTINGS = DEFAULT_SETTINGS;
window.CS_CURRICULUM = CS_CURRICULUM;
window.ICONS = ICONS;
window.Store = Store;
window.getSubjectsForSemester = getSubjectsForSemester;
window.escapeHtml = escapeHtml;
window.sanitizeGitHubHandle = sanitizeGitHubHandle;
window.calculateGradeAndSgpa = calculateGradeAndSgpa;
window.getStudentAttendanceStats = getStudentAttendanceStats;
window.seedDemoData = seedDemoData;
window.showToast = showToast;
window.generateId = generateId;
