document.addEventListener('DOMContentLoaded', () => {
    let students = Store.getStudents();
    let nameSortAsc = true;

    const form = document.getElementById('studentForm');
    const tableBody = document.querySelector('#studentTable tbody');
    const idInput = document.getElementById('studentId');
    const editingIdInput = document.getElementById('editingId');
    const resetBtn = document.getElementById('resetBtn');
    const globalSearch = document.getElementById('globalSearch');
    const filterSection = document.getElementById('filterSection');
    const filterSem = document.getElementById('filterSem');
    const sortNameBtn = document.getElementById('sortNameBtn');
    const exportBtn = document.getElementById('exportBtn');
    const viewModal = document.getElementById('viewModal');
    const closeModalBtn = document.getElementById('closeModalBtn');

    const settings = Store.getSettings();
    const sidebarTerm = document.getElementById('sidebarTerm');
    if (sidebarTerm) sidebarTerm.textContent = settings.academicTerm;

    // Pre-fill search from ?search= query param if navigated from Dashboard
    const urlParams = new URLSearchParams(window.location.search);
    const initialQuery = urlParams.get('search') || '';
    if (initialQuery) {
        globalSearch.value = initialQuery;
    }

    idInput.value = generateId();

    function saveAll() {
        Store.saveStudents(students);
    }

    function getFilteredStudents() {
        const term = globalSearch.value.trim().toLowerCase();
        const sectionVal = filterSection.value;
        const semVal = filterSem.value;

        return students.filter(s => {
            const matchesTerm = !term ||
                s.name.toLowerCase().includes(term) ||
                s.id.toLowerCase().includes(term) ||
                (s.track || '').toLowerCase().includes(term) ||
                (s.github || '').toLowerCase().includes(term) ||
                s.email.toLowerCase().includes(term);
            const matchesSection = !sectionVal || (s.section || s.department) === sectionVal;
            const matchesSem = !semVal || String(s.semester) === semVal;
            return matchesTerm && matchesSection && matchesSem;
        });
    }

    function renderTable() {
        const filtered = getFilteredStudents();
        const attendanceData = Store.getAttendance();
        const threshold = Store.getSettings().attendanceThreshold;

        document.getElementById('studentCountBadge').textContent = `${filtered.length} of ${students.length} students`;
        tableBody.innerHTML = '';

        if (filtered.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No matching CS students found.</td></tr>`;
            return;
        }

        filtered.forEach(student => {
            const att = getStudentAttendanceStats(student.id, attendanceData);
            let attBadge = `<span class="badge badge-primary">No records</span>`;
            if (att.percent !== null) {
                const cls = att.percent < threshold ? 'badge-danger' : 'badge-success';
                attBadge = `<span class="badge ${cls}">${att.percent}%</span>`;
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${escapeHtml(student.id)}</strong></td>
                <td>
                    <div><strong>${escapeHtml(student.name)}</strong></div>
                    <small style="color:var(--text-muted-color)">${escapeHtml(student.email)}</small>
                </td>
                <td><span class="badge badge-primary">${escapeHtml(student.section || student.department || 'CSE')}</span></td>
                <td>Sem ${escapeHtml(student.semester)}</td>
                <td><span class="badge badge-purple">${escapeHtml(student.track || 'Core CS')}</span></td>
                <td>${attBadge}</td>
                <td>
                    <div style="display:flex; gap: 6px;">
                        <button class="btn btn-outline btn-sm" data-action="view" data-id="${escapeHtml(student.id)}" title="View Profile">👁</button>
                        <button class="btn btn-primary btn-sm" data-action="edit" data-id="${escapeHtml(student.id)}" title="Edit">✏️</button>
                        <button class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHtml(student.id)}" title="Delete">🗑</button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        });
    }

    function resetFormState() {
        form.reset();
        editingIdInput.value = '';
        document.getElementById('studentSem').value = '3';
        document.getElementById('formTitle').textContent = 'Add New CS Student';
        document.getElementById('submitBtn').textContent = 'Add Student';
        idInput.value = generateId();
    }

    // Event Delegation on Table Actions (safe against search/filter/sort!)
    tableBody.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const { action, id } = btn.dataset;

        if (action === 'view') openViewModal(id);
        else if (action === 'edit') startEditStudent(id);
        else if (action === 'delete') deleteStudentById(id);
    });

    // Form Submit (Add / Edit)
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const editingId = editingIdInput.value;
        const studentPayload = {
            id: document.getElementById('studentId').value.trim(),
            name: document.getElementById('studentName').value.trim(),
            email: document.getElementById('studentEmail').value.trim(),
            department: 'Computer Science',
            section: document.getElementById('studentSection').value,
            semester: document.getElementById('studentSem').value,
            track: document.getElementById('studentTrack').value,
            github: sanitizeGitHubHandle(document.getElementById('studentGithub').value),
            phone: document.getElementById('studentPhone').value.trim()
        };

        if (!editingId) {
            students.push(studentPayload);
            showToast('CS Student Added Successfully!', 'success');
        } else {
            const idx = students.findIndex(s => s.id === editingId);
            if (idx !== -1) {
                students[idx] = studentPayload;
                showToast('Student Updated Successfully!', 'success');
            }
        }

        saveAll();
        renderTable();
        resetFormState();
    });

    resetBtn.addEventListener('click', resetFormState);

    function deleteStudentById(id) {
        const student = students.find(s => s.id === id);
        if (!student) return;

        if (!confirm(`Delete ${student.name} (${student.id}) and their attendance/marks records?`)) {
            return;
        }

        students = students.filter(s => s.id !== id);
        saveAll();

        // Clean up orphaned records in Marks & Attendance
        const marksData = Store.getMarks();
        if (marksData[id]) {
            delete marksData[id];
            Store.saveMarks(marksData);
        }
        const attData = Store.getAttendance();
        let attChanged = false;
        Object.keys(attData).forEach(dateKey => {
            if (attData[dateKey] && Object.prototype.hasOwnProperty.call(attData[dateKey], id)) {
                delete attData[dateKey][id];
                attChanged = true;
            }
        });
        if (attChanged) Store.saveAttendance(attData);

        if (editingIdInput.value === id) resetFormState();
        renderTable();
        showToast('Student Deleted', 'error');
    }

    function startEditStudent(id) {
        const student = students.find(s => s.id === id);
        if (!student) return;

        editingIdInput.value = student.id;
        document.getElementById('studentId').value = student.id;
        document.getElementById('studentName').value = student.name;
        document.getElementById('studentEmail').value = student.email;
        document.getElementById('studentSection').value = student.section || 'CSE-A';
        document.getElementById('studentSem').value = String(student.semester || '3');
        document.getElementById('studentTrack').value = student.track || 'Systems & Core CS';
        document.getElementById('studentGithub').value = student.github || '';
        document.getElementById('studentPhone').value = student.phone || '';

        document.getElementById('formTitle').textContent = `Edit Student (${student.id})`;
        document.getElementById('submitBtn').textContent = 'Update Student';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openViewModal(id) {
        const student = students.find(s => s.id === id);
        if (!student) return;

        const att = getStudentAttendanceStats(student.id);
        const marks = Store.getMarks()[student.id];
        const calc = marks ? calculateGradeAndSgpa(marks) : null;
        const gh = sanitizeGitHubHandle(student.github);

        const attText = att.percent !== null
            ? `${att.percent}% (${att.attended}/${att.totalDays} classes)`
            : 'No sessions recorded';
        const academicText = calc
            ? `SGPA ${calc.sgpa.toFixed(2)} • ${calc.percent.toFixed(1)}% (${calc.grade})`
            : 'Marks not entered yet';

        document.getElementById('studentDetails').innerHTML = `
            <p><strong>Roll No:</strong> ${escapeHtml(student.id)}</p>
            <p><strong>Name:</strong> ${escapeHtml(student.name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(student.email)}</p>
            <p><strong>Section &amp; Semester:</strong> ${escapeHtml(student.section || student.department)} • Semester ${escapeHtml(student.semester)}</p>
            <p><strong>CS Track:</strong> <span class="badge badge-purple">${escapeHtml(student.track || 'Core CS')}</span></p>
            <p><strong>GitHub:</strong> ${gh ? `<a href="https://github.com/${encodeURIComponent(gh)}" target="_blank" rel="noopener noreferrer">@${escapeHtml(gh)}</a>` : 'Not provided'}</p>
            <p><strong>Phone:</strong> ${escapeHtml(student.phone)}</p>
            <hr style="border:none; border-top:1px solid var(--border); margin: 0.75rem 0;">
            <p><strong>Cumulative Attendance:</strong> ${escapeHtml(attText)}</p>
            <p><strong>Academic Standing:</strong> ${escapeHtml(academicText)}</p>
        `;
        viewModal.classList.add('open');
    }

    closeModalBtn.addEventListener('click', () => viewModal.classList.remove('open'));
    viewModal.addEventListener('click', (e) => {
        if (e.target === viewModal) viewModal.classList.remove('open');
    });

    globalSearch.addEventListener('input', renderTable);
    filterSection.addEventListener('change', renderTable);
    filterSem.addEventListener('change', renderTable);

    // Sort by Name
    sortNameBtn.addEventListener('click', () => {
        students.sort((a, b) => {
            const cmp = a.name.toLowerCase().localeCompare(b.name.toLowerCase());
            return nameSortAsc ? cmp : -cmp;
        });
        nameSortAsc = !nameSortAsc;
        saveAll();
        renderTable();
        showToast(`Sorted by Name ${nameSortAsc ? '(Z-A)' : '(A-Z)'}`, 'success');
    });

    // RFC-4180 safe CSV Export
    function csvCell(value) {
        const str = String(value ?? '');
        return `"${str.replace(/"/g, '""')}"`;
    }

    exportBtn.addEventListener('click', () => {
        if (students.length === 0) {
            showToast('No students to export', 'warning');
            return;
        }
        const headers = ['Roll No', 'Name', 'Email', 'Department', 'Section', 'Semester', 'CS Track', 'GitHub', 'Phone'];
        const csvRows = [headers.map(csvCell).join(',')];

        students.forEach(s => {
            csvRows.push([
                s.id,
                s.name,
                s.email,
                s.department || 'Computer Science',
                s.section || '',
                s.semester,
                s.track || '',
                s.github || '',
                s.phone
            ].map(csvCell).join(','));
        });

        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'cs_students_2nd_year.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showToast('Exported to CSV successfully');
    });

    renderTable();
});
