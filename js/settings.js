document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('settingsForm');
    const institutionInput = document.getElementById('institutionName');
    const termInput = document.getElementById('academicTerm');
    const attThresholdInput = document.getElementById('attendanceThreshold');
    const passingMarksInput = document.getElementById('passingMarks');
    const storageStats = document.getElementById('storageStats');

    function populateSettingsForm() {
        const s = Store.getSettings();
        institutionInput.value = s.institutionName;
        termInput.value = s.academicTerm;
        attThresholdInput.value = s.attendanceThreshold;
        passingMarksInput.value = s.passingMarks;

        const sidebarTerm = document.getElementById('sidebarTerm');
        if (sidebarTerm) sidebarTerm.textContent = s.academicTerm;
    }

    function updateStorageStats() {
        const studentsCount = Store.getStudents().length;
        const attDays = Object.keys(Store.getAttendance()).length;
        const marksCount = Object.keys(Store.getMarks()).length;
        storageStats.innerHTML = `
            <strong>Stored Records:</strong>
            <span class="tabular">${studentsCount} student(s) · ${attDays} attendance session(s) · ${marksCount} grade record(s)</span>
        `;
    }

    function renderCurriculumLists() {
        const renderList = (elId, subjects) => {
            const el = document.getElementById(elId);
            el.innerHTML = subjects.map(s =>
                `<li><span class="badge badge-neutral mono">${escapeHtml(s.code)}</span> ${escapeHtml(s.name)}</li>`
            ).join('');
        };
        renderList('sem3List', getSubjectsForSemester('3'));
        renderList('sem4List', getSubjectsForSemester('4'));
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const updated = {
            institutionName: institutionInput.value.trim() || DEFAULT_SETTINGS.institutionName,
            academicTerm: termInput.value.trim() || DEFAULT_SETTINGS.academicTerm,
            attendanceThreshold: Math.min(100, Math.max(1, Number(attThresholdInput.value) || 75)),
            passingMarks: Math.min(100, Math.max(1, Number(passingMarksInput.value) || 40))
        };

        Store.saveSettings(updated);

        const marksData = Store.getMarks();
        Object.keys(marksData).forEach(id => {
            marksData[id] = {
                ...marksData[id],
                ...calculateGradeAndSgpa(marksData[id], updated.passingMarks)
            };
        });
        Store.saveMarks(marksData);

        populateSettingsForm();
        showToast('Settings saved', 'success');
    });

    document.getElementById('resetSettingsBtn').addEventListener('click', () => {
        Store.saveSettings(DEFAULT_SETTINGS);
        populateSettingsForm();
        showToast('Default policy restored', 'success');
    });

    document.getElementById('seedDemoBtn').addEventListener('click', () => {
        if (!confirm('Reset to sample second-year CS cohort data? Existing records will be replaced.')) {
            return;
        }
        seedDemoData(true);
        updateStorageStats();
        showToast('Sample cohort data loaded', 'success');
    });

    document.getElementById('exportBackupBtn').addEventListener('click', () => {
        const backup = {
            version: 1,
            exportedAt: new Date().toISOString(),
            settings: Store.getSettings(),
            students: Store.getStudents(),
            attendance_data: Store.getAttendance(),
            marks_data: Store.getMarks()
        };
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cse_portal_backup_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showToast('JSON backup exported', 'success');
    });

    document.getElementById('importBackupInput').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(reader.result);
                if (!Array.isArray(parsed.students) || typeof parsed.attendance_data !== 'object' || typeof parsed.marks_data !== 'object') {
                    throw new Error('Invalid backup structure');
                }
                Store.saveStudents(parsed.students);
                Store.saveAttendance(parsed.attendance_data || {});
                Store.saveMarks(parsed.marks_data || {});
                if (parsed.settings) Store.saveSettings(parsed.settings);
                localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');

                populateSettingsForm();
                updateStorageStats();
                showToast('Backup imported', 'success');
            } catch {
                showToast('Invalid JSON backup file', 'error');
            } finally {
                e.target.value = '';
            }
        };
        reader.readAsText(file);
    });

    document.getElementById('clearAllDataBtn').addEventListener('click', () => {
        if (!confirm('Clear all students, attendance, and grade records? This cannot be undone.')) {
            return;
        }
        Store.saveStudents([]);
        Store.saveAttendance({});
        Store.saveMarks({});
        localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
        updateStorageStats();
        showToast('All records cleared', 'warning');
    });

    populateSettingsForm();
    updateStorageStats();
    renderCurriculumLists();
});
