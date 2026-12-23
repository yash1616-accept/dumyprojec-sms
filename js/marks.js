document.addEventListener('DOMContentLoaded', () => {
    const students = Store.getStudents();
    let marksData = Store.getMarks();
    const settings = Store.getSettings();

    const studentSelect = document.getElementById('studentSelect');
    const marksForm = document.getElementById('marksForm');
    const subjectInputs = document.querySelectorAll('.subject-mark');

    const dispTotal = document.getElementById('dispTotal');
    const dispPercent = document.getElementById('dispPercent');
    const dispSgpa = document.getElementById('dispSgpa');
    const dispStatus = document.getElementById('dispStatus');
    const dispGrade = document.getElementById('dispGrade');

    const marksTableBody = document.querySelector('#marksTable tbody');
    const marksSearch = document.getElementById('marksSearch');
    const marksFilterSem = document.getElementById('marksFilterSem');
    const transcriptModal = document.getElementById('transcriptModal');

    const sidebarTerm = document.getElementById('sidebarTerm');
    if (sidebarTerm) sidebarTerm.textContent = settings.academicTerm;
    document.getElementById('passingHint').textContent =
        `Minimum passing requirement: ${settings.passingMarks}/100 per subject`;

    students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = `${student.id} — ${student.name} (Sem ${student.semester})`;
        studentSelect.appendChild(option);
    });

    function updateSubjectLabels(semester) {
        const subjects = getSubjectsForSemester(semester);
        subjects.forEach((subj, idx) => {
            const lbl = document.getElementById(`lblSub${idx + 1}`);
            if (lbl) lbl.textContent = `${subj.code}: ${subj.name}`;
        });
    }

    function calculateOnFly() {
        const values = [];
        let validCount = 0;
        subjectInputs.forEach(input => {
            const raw = input.value.trim();
            if (raw !== '' && !isNaN(Number(raw))) {
                values.push(Math.min(100, Math.max(0, Number(raw))));
                validCount++;
            } else {
                values.push(0);
            }
        });

        if (validCount === 5) {
            const calc = calculateGradeAndSgpa({
                sub1: values[0],
                sub2: values[1],
                sub3: values[2],
                sub4: values[3],
                sub5: values[4]
            }, settings.passingMarks);

            dispTotal.textContent = calc.total;
            dispPercent.textContent = `${calc.percent.toFixed(2)}%`;
            dispSgpa.textContent = calc.sgpa.toFixed(2);
            dispGrade.textContent = calc.grade;
            dispStatus.textContent = calc.hasBacklog
                ? `Backlog (${calc.failedSubjects})`
                : 'Pass';
            dispGrade.classList.toggle('is-fail', calc.grade === 'Fail');
        } else {
            dispTotal.textContent = '0';
            dispPercent.textContent = '0%';
            dispSgpa.textContent = '0.00';
            dispStatus.textContent = '-';
            dispGrade.textContent = '-';
            dispGrade.classList.remove('is-fail');
        }
    }

    subjectInputs.forEach(input => input.addEventListener('input', calculateOnFly));

    studentSelect.addEventListener('change', (e) => {
        const id = e.target.value;
        const student = students.find(s => s.id === id);
        updateSubjectLabels(student ? student.semester : 'default');

        if (id && marksData[id]) {
            const m = marksData[id];
            document.getElementById('sub1').value = m.sub1;
            document.getElementById('sub2').value = m.sub2;
            document.getElementById('sub3').value = m.sub3;
            document.getElementById('sub4').value = m.sub4;
            document.getElementById('sub5').value = m.sub5;
        } else {
            marksForm.reset();
            studentSelect.value = id;
        }
        calculateOnFly();
    });

    marksForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = studentSelect.value;
        if (!id) {
            showToast('Select a student first', 'error');
            return;
        }

        const scores = {
            sub1: Number(document.getElementById('sub1').value) || 0,
            sub2: Number(document.getElementById('sub2').value) || 0,
            sub3: Number(document.getElementById('sub3').value) || 0,
            sub4: Number(document.getElementById('sub4').value) || 0,
            sub5: Number(document.getElementById('sub5').value) || 0
        };

        const calc = calculateGradeAndSgpa(scores, settings.passingMarks);
        marksData[id] = { ...scores, ...calc };
        Store.saveMarks(marksData);

        showToast('Grades and SGPA saved', 'success');
        renderTable();
    });

    function renderTable() {
        const filter = marksSearch.value.trim().toLowerCase();
        const semFilter = marksFilterSem.value;

        let rows = students.map(s => ({
            student: s,
            marks: marksData[s.id] || null
        }));

        if (filter) {
            rows = rows.filter(r =>
                r.student.name.toLowerCase().includes(filter) ||
                r.student.id.toLowerCase().includes(filter)
            );
        }
        if (semFilter) {
            rows = rows.filter(r => String(r.student.semester) === semFilter);
        }

        marksTableBody.innerHTML = '';
        if (rows.length === 0) {
            marksTableBody.innerHTML = `<tr><td colspan="8" style="text-align:center;">No records found.</td></tr>`;
            return;
        }

        rows.forEach(({ student, marks }) => {
            const tr = document.createElement('tr');
            if (marks) {
                const calc = calculateGradeAndSgpa(marks, settings.passingMarks);
                const badgeClass = calc.grade === 'Fail' ? 'badge-danger' : 'badge-success';
                const gradeLabel = calc.hasBacklog ? `Fail (${calc.failedSubjects} BL)` : calc.grade;

                tr.innerHTML = `
                    <td class="mono"><strong>${escapeHtml(student.id)}</strong></td>
                    <td>${escapeHtml(student.name)}</td>
                    <td>${escapeHtml(student.section || student.department)} · Sem ${escapeHtml(student.semester)}</td>
                    <td class="tabular">${calc.total} / 500</td>
                    <td class="tabular">${calc.percent.toFixed(2)}%</td>
                    <td class="tabular"><strong>${calc.sgpa.toFixed(2)}</strong></td>
                    <td><span class="badge ${badgeClass}">${escapeHtml(gradeLabel)}</span></td>
                    <td>
                        <button class="btn btn-outline btn-sm" data-transcript="${escapeHtml(student.id)}">${ICONS.file} View</button>
                    </td>
                `;
            } else {
                tr.innerHTML = `
                    <td class="mono"><strong>${escapeHtml(student.id)}</strong></td>
                    <td>${escapeHtml(student.name)}</td>
                    <td>${escapeHtml(student.section || student.department)} · Sem ${escapeHtml(student.semester)}</td>
                    <td colspan="5" style="color:var(--text-muted-color);">Not graded</td>
                `;
            }
            marksTableBody.appendChild(tr);
        });
    }

    function openTranscript(studentId) {
        const student = students.find(s => s.id === studentId);
        const marks = marksData[studentId];
        if (!student || !marks) return;

        const subjects = getSubjectsForSemester(student.semester);
        const calc = calculateGradeAndSgpa(marks, settings.passingMarks);
        const att = getStudentAttendanceStats(student.id);

        const subjectRows = subjects.map(subj => {
            const score = Number(marks[subj.key]) || 0;
            const passed = score >= settings.passingMarks;
            return `
                <tr>
                    <td class="mono"><strong>${escapeHtml(subj.code)}</strong></td>
                    <td>${escapeHtml(subj.name)}</td>
                    <td class="tabular">${score} / 100</td>
                    <td><span class="badge ${passed ? 'badge-success' : 'badge-danger'}">${passed ? 'Pass' : 'Backlog'}</span></td>
                </tr>
            `;
        }).join('');

        document.getElementById('transcriptBody').innerHTML = `
            <div class="transcript-header">
                <h3>${escapeHtml(settings.institutionName)}</h3>
                <p style="font-size:0.82rem;">Statement of Grades · ${escapeHtml(settings.academicTerm)}</p>
            </div>
            <div class="transcript-meta">
                <div><strong>Student:</strong> ${escapeHtml(student.name)}</div>
                <div><strong>Roll No:</strong> <span class="mono">${escapeHtml(student.id)}</span></div>
                <div><strong>Section:</strong> ${escapeHtml(student.section || student.department)}</div>
                <div><strong>Semester:</strong> Semester ${escapeHtml(student.semester)}</div>
                <div><strong>Track:</strong> ${escapeHtml(student.track || 'Core CS')}</div>
                <div><strong>Attendance:</strong> ${att.percent !== null ? `${att.percent}%` : 'N/A'}</div>
            </div>
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Code</th>
                            <th>Course Title</th>
                            <th>Marks</th>
                            <th>Result</th>
                        </tr>
                    </thead>
                    <tbody>${subjectRows}</tbody>
                </table>
            </div>
            <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:1rem; margin-top:1rem; padding:0.85rem 1rem; background:var(--bg-color); border:1px solid var(--border); border-radius:var(--radius-md); font-size:0.88rem;">
                <div class="tabular"><strong>Total:</strong> ${calc.total} / 500</div>
                <div class="tabular"><strong>Percentage:</strong> ${calc.percent.toFixed(2)}%</div>
                <div class="tabular"><strong>SGPA:</strong> ${calc.sgpa.toFixed(2)} / 10</div>
                <div><strong>Grade:</strong> <span class="badge ${calc.grade === 'Fail' ? 'badge-danger' : 'badge-success'}">${escapeHtml(calc.grade)}</span></div>
            </div>
        `;
        transcriptModal.classList.add('open');
    }

    marksTableBody.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-transcript]');
        if (btn) openTranscript(btn.dataset.transcript);
    });

    const closeTranscript = () => transcriptModal.classList.remove('open');
    document.getElementById('closeTranscriptBtn').addEventListener('click', closeTranscript);
    document.getElementById('closeTranscriptFooterBtn').addEventListener('click', closeTranscript);
    transcriptModal.addEventListener('click', (e) => {
        if (e.target === transcriptModal) closeTranscript();
    });

    marksSearch.addEventListener('input', renderTable);
    marksFilterSem.addEventListener('change', renderTable);

    updateSubjectLabels('default');
    renderTable();
});
