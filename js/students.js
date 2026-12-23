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

        document.getElementById('studentCountBadge').textContent = `${filtered.length} of ${students.length}`;
        tableBody.innerHTML = '';

        if (filtered.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No matching students found.</td></tr>`;
            return;
        }

        filtered.forEach(student => {
            const att = getStudentAttendanceStats(student.id, attendanceData);
            let attBadge = `<span class="badge badge-neutral">Unrecorded</span>`;
            if (att.percent !== null) {
                const cls = att.percent < threshold ? 'badge-danger' : 'badge-success';
                attBadge = `<span class="badge ${cls} tabular">${att.percent}%</span>`;
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="mono"><strong>${escapeHtml(student.id)}</strong></td>
                <td>
                    <div><strong>${escapeHtml(student.name)}</strong></div>
                    <div style="font-size:0.78rem; color:var(--text-muted-color)">${escapeHtml(student.email)}</div>
                </td>
                <td><span class="badge badge-primary">${escapeHtml(student.section || student.department || 'CSE')}</span></td>
                <td class="tabular">Sem ${escapeHtml(student.semester)}</td>
                <td><span class="badge badge-neutral">${escapeHtml(student.track || 'Core CS')}</span></td>
                <td>${attBadge}</td>
                <td>
                    <div style="display:flex; gap: 5px;">
                        <button class="btn btn-outline btn-icon" data-action="view" data-id="${escapeHtml(student.id)}" title="View profile" aria-label="View profile">${ICONS.eye}</button>
                        <button class="btn btn-outline btn-icon" data-action="edit" data-id="${escapeHtml(student.id)}" title="Edit student" aria-label="Edit student">${ICONS.edit}</button>
                        <button class="btn btn-ghost-danger btn-icon" data-action="delete" data-id="${escapeHtml(student.id)}" title="Delete student" aria-label="Delete student">${ICONS.trash}</button>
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
        document.getElementById('formTitle').textContent = 'Register Student';
        document.getElementById('submitBtn').textContent = 'Save Student';
        idInput.value = generateId();
    }

    tableBody.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const { action, id } = btn.dataset;

        if (action === 'view') openViewModal(id);
        else if (action === 'edit') startEditStudent(id);
        else if (action === 'delete') deleteStudentById(id);
    });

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
            showToast('Student record added', 'success');
        } else {
            const idx = students.findIndex(s => s.id === editingId);
            if (idx !== -1) {
                students[idx] = studentPayload;
                showToast('Student record updated', 'success');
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

        if (!confirm(`Remove ${student.name} (${student.id}) along with their attendance and grade records?`)) {
            return;
        }

        students = students.filter(s => s.id !== id);
        saveAll();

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
        showToast('Student record removed', 'warning');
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
        document.getElementById('submitBtn').textContent = 'Update Record';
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
            ? `${att.percent}% (${att.attended} of ${att.totalDays} sessions)`
            : 'No attendance recorded';
        const academicText = calc
            ? `SGPA ${calc.sgpa.toFixed(2)} · ${calc.percent.toFixed(1)}% (${calc.grade})`
            : 'Grades not entered';

        document.getElementById('studentDetails').innerHTML = `
            <p><strong>Roll Number:</strong> <span class="mono">${escapeHtml(student.id)}</span></p>
            <p><strong>Name:</strong> ${escapeHtml(student.name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(student.email)}</p>
            <p><strong>Section &amp; Semester:</strong> ${escapeHtml(student.section || student.department)} · Semester ${escapeHtml(student.semester)}</p>
            <p><strong>Track:</strong> ${escapeHtml(student.track || 'Core CS')}</p>
            <p><strong>GitHub:</strong> ${gh ? `<a href="https://github.com/${encodeURIComponent(gh)}" target="_blank" rel="noopener noreferrer">@${escapeHtml(gh)}</a>` : 'Not provided'}</p>
            <p><strong>Phone:</strong> <span class="tabular">${escapeHtml(student.phone)}</span></p>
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

    sortNameBtn.addEventListener('click', () => {
        students.sort((a, b) => {
            const cmp = a.name.toLowerCase().localeCompare(b.name.toLowerCase());
            return nameSortAsc ? cmp : -cmp;
        });
        nameSortAsc = !nameSortAsc;
        sortNameBtn.textContent = nameSortAsc ? 'Sort A–Z' : 'Sort Z–A';
        saveAll();
        renderTable();
    });

    function csvCell(value) {
        const str = String(value ?? '');
        return `"${str.replace(/"/g, '""')}"`;
    }

    exportBtn.addEventListener('click', () => {
        if (students.length === 0) {
            showToast('No student records to export', 'warning');
            return;
        }
        const headers = ['Roll No', 'Name', 'Email', 'Department', 'Section', 'Semester', 'Track', 'GitHub', 'Phone'];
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
        a.download = 'cse_students.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showToast('Exported CSV');
    });

    renderTable();
});
