document.addEventListener('DOMContentLoaded', () => {
    const students = Store.getStudents();
    let attendanceData = Store.getAttendance();
    const settings = Store.getSettings();

    const attDate = document.getElementById('attDate');
    const tableBody = document.querySelector('#attendanceTable tbody');
    const statPresent = document.getElementById('statPresent');
    const statAbsent = document.getElementById('statAbsent');
    const statPercent = document.getElementById('statPercent');
    const statShortage = document.getElementById('statShortage');
    const attSearch = document.getElementById('attSearch');
    const attFilterSection = document.getElementById('attFilterSection');
    const attFilterSem = document.getElementById('attFilterSem');

    const sidebarTerm = document.getElementById('sidebarTerm');
    if (sidebarTerm) sidebarTerm.textContent = settings.academicTerm;
    document.getElementById('thresholdHint').textContent =
        `Track daily attendance and monitor the ${settings.attendanceThreshold}% CS department eligibility rule`;

    const today = new Date().toISOString().split('T')[0];
    attDate.value = today;

    // Keeps full attendance state for the active date even when filtering/searching
    let draftDayMap = {};

    function loadDraftForDate(dateKey) {
        const savedDay = attendanceData[dateKey] || {};
        draftDayMap = {};
        students.forEach(s => {
            draftDayMap[s.id] = savedDay[s.id] !== undefined ? Boolean(savedDay[s.id]) : true;
        });
    }

    function calculateStats() {
        if (students.length === 0) {
            statPresent.textContent = '0';
            statAbsent.textContent = '0';
            statPercent.textContent = '0%';
            statShortage.textContent = '0';
            return;
        }

        let present = 0;
        let absent = 0;
        let shortageCount = 0;

        // Preview cumulative stats including current unsaved draft for the active date
        const previewAttendance = { ...attendanceData, [attDate.value]: { ...draftDayMap } };

        students.forEach(s => {
            if (draftDayMap[s.id]) present++;
            else absent++;

            const stats = getStudentAttendanceStats(s.id, previewAttendance);
            if (stats.percent !== null && stats.percent < settings.attendanceThreshold) {
                shortageCount++;
            }
        });

        statPresent.textContent = present;
        statAbsent.textContent = absent;
        const total = present + absent;
        statPercent.textContent = `${total === 0 ? 0 : Math.round((present / total) * 100)}%`;
        statShortage.textContent = shortageCount;
    }

    function getFilteredStudents() {
        const term = attSearch.value.trim().toLowerCase();
        const section = attFilterSection.value;
        const sem = attFilterSem.value;

        return students.filter(s => {
            const matchesTerm = !term || s.name.toLowerCase().includes(term) || s.id.toLowerCase().includes(term);
            const matchesSection = !section || (s.section || s.department) === section;
            const matchesSem = !sem || String(s.semester) === sem;
            return matchesTerm && matchesSection && matchesSem;
        });
    }

    function renderTable() {
        tableBody.innerHTML = '';
        if (students.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No students found. Add students first.</td></tr>`;
            calculateStats();
            return;
        }

        const filtered = getFilteredStudents();
        if (filtered.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No matching students for current filters.</td></tr>`;
            calculateStats();
            return;
        }

        const previewAttendance = { ...attendanceData, [attDate.value]: { ...draftDayMap } };

        filtered.forEach(student => {
            const isPresent = Boolean(draftDayMap[student.id]);
            const stats = getStudentAttendanceStats(student.id, previewAttendance);
            const cumBadge = stats.percent === null
                ? `<span class="badge badge-primary">New</span>`
                : stats.percent < settings.attendanceThreshold
                    ? `<span class="badge badge-danger">${stats.percent}% (${stats.attended}/${stats.totalDays}) • Shortage</span>`
                    : `<span class="badge badge-success">${stats.percent}% (${stats.attended}/${stats.totalDays})</span>`;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${escapeHtml(student.id)}</strong></td>
                <td>${escapeHtml(student.name)}</td>
                <td>${escapeHtml(student.section || student.department)} • Sem ${escapeHtml(student.semester)}</td>
                <td>${cumBadge}</td>
                <td>
                    <input type="checkbox" class="custom-checkbox att-checkbox" data-id="${escapeHtml(student.id)}" ${isPresent ? 'checked' : ''}>
                </td>
            `;
            tableBody.appendChild(tr);
        });

        calculateStats();
    }

    tableBody.addEventListener('change', (e) => {
        const cb = e.target.closest('.att-checkbox');
        if (!cb) return;
        draftDayMap[cb.dataset.id] = cb.checked;
        renderTable();
    });

    function setVisibleAttendance(isPresent) {
        const visibleIds = getFilteredStudents().map(s => s.id);
        if (visibleIds.length === 0) return;
        visibleIds.forEach(id => {
            draftDayMap[id] = isPresent;
        });
        renderTable();
        showToast(`Marked ${visibleIds.length} visible student(s) as ${isPresent ? 'present' : 'absent'}`);
    }

    document.getElementById('markAllBtn').addEventListener('click', () => setVisibleAttendance(true));
    document.getElementById('markNoneBtn').addEventListener('click', () => setVisibleAttendance(false));

    document.getElementById('saveAttBtn').addEventListener('click', () => {
        if (students.length === 0) {
            showToast('No students to mark attendance for.', 'warning');
            return;
        }
        const dateKey = attDate.value;
        if (!dateKey) {
            showToast('Please select a valid date.', 'error');
            return;
        }

        attendanceData[dateKey] = { ...draftDayMap };
        Store.saveAttendance(attendanceData);
        renderTable();
        showToast(`Attendance saved for ${dateKey}!`, 'success');
    });

    attDate.addEventListener('change', () => {
        loadDraftForDate(attDate.value);
        renderTable();
    });

    attSearch.addEventListener('input', renderTable);
    attFilterSection.addEventListener('change', renderTable);
    attFilterSem.addEventListener('change', renderTable);

    loadDraftForDate(attDate.value);
    renderTable();
});
