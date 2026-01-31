document.addEventListener('DOMContentLoaded', () => {
    let studentList = [];
    let savedRecords = JSON.parse(localStorage.getItem('student_pencapaian_2026')) || [];
    let recordCounter = savedRecords.length > 0 ? Math.max(...savedRecords.map(r => r.bil)) + 1 : 1;

    // Elements
    const addStudentBtn = document.getElementById('addStudentBtn');
    const studentListContainer = document.getElementById('studentListContainer');
    const addRecordBtn = document.getElementById('addRecordBtn');
    const tableBody = document.getElementById('tableBody');
    const pdfBtn = document.getElementById('btnSavePDF');
    const clearBtn = document.getElementById('btnClearAll');
    const exportBtn = document.getElementById('btnExportExcel');

    // Inputs
    const inputs = {
        tarikh: document.getElementById('input_tarikh'),
        acara: document.getElementById('input_acara'),
        peringkat: document.getElementById('input_peringkat'),
        pencapaianUmum: document.getElementById('input_pencapaian_umum'),

        // Student Temp Inputs
        tempNama: document.getElementById('temp_nama'),
        tempKelas: document.getElementById('temp_kelas'),
        tempPencapaian: document.getElementById('temp_pencapaian')
    };

    // Load initial records
    const renderTable = () => {
        tableBody.innerHTML = '';
        savedRecords.forEach(record => {
            const count = record.students.length;
            record.students.forEach((student, index) => {
                const tr = document.createElement('tr');

                if (index === 0) {
                    const tdBil = document.createElement('td');
                    tdBil.rowSpan = count;
                    tdBil.innerText = record.bil;
                    tr.appendChild(tdBil);

                    const tdTarikh = document.createElement('td');
                    tdTarikh.rowSpan = count;
                    tdTarikh.innerText = record.tarikh;
                    tr.appendChild(tdTarikh);
                }

                const tdNama = document.createElement('td');
                tdNama.className = 'text-left';
                tdNama.innerText = student.nama;
                tr.appendChild(tdNama);

                const tdKelas = document.createElement('td');
                tdKelas.innerText = student.kelas;
                tr.appendChild(tdKelas);

                if (index === 0) {
                    const tdAcara = document.createElement('td');
                    tdAcara.rowSpan = count;
                    tdAcara.innerText = record.acara;
                    tr.appendChild(tdAcara);

                    const tdPeringkat = document.createElement('td');
                    tdPeringkat.rowSpan = count;
                    tdPeringkat.innerText = record.peringkat;
                    tr.appendChild(tdPeringkat);
                }

                const tdPencapaian = document.createElement('td');
                tdPencapaian.innerText = student.pencapaian;
                tr.appendChild(tdPencapaian);

                tableBody.appendChild(tr);
            });
        });
    };

    renderTable();

    // Add Student to Temporary List
    addStudentBtn.addEventListener('click', () => {
        const nama = inputs.tempNama.value.trim();
        const kelas = inputs.tempKelas.value.trim();
        const pencapaian = inputs.tempPencapaian.value.trim() || inputs.pencapaianUmum.value.trim();

        if (!nama || !kelas) {
            alert('Sila isi Nama dan Kelas murid.');
            return;
        }

        studentList.push({ nama, kelas, pencapaian });
        renderStudentList();

        // Reset student inputs
        inputs.tempNama.value = '';
        inputs.tempKelas.value = '';
        inputs.tempPencapaian.value = '';
        inputs.tempNama.focus();
    });

    const renderStudentList = () => {
        studentListContainer.innerHTML = '';
        studentList.forEach((s, index) => {
            const div = document.createElement('div');
            div.className = 'student-list-item';
            div.innerHTML = `
                <span>${index + 1}. ${s.nama} (${s.kelas}) - ${s.pencapaian}</span>
                <span class="remove-student" onclick="removeStudent(${index})">X</span>
            `;
            studentListContainer.appendChild(div);
        });
    };

    window.removeStudent = (index) => {
        studentList.splice(index, 1);
        renderStudentList();
    };

    // Add Full Record to Main Table
    addRecordBtn.addEventListener('click', () => {
        if (studentList.length === 0) {
            alert('Sila tambah sekurang-kurangnya seorang murid.');
            return;
        }

        const tarikh = inputs.tarikh.value.trim();
        const acara = inputs.acara.value.trim();
        const peringkat = inputs.peringkat.value;

        if (!tarikh || !acara) {
            alert('Sila isi Tarikh dan Nama Acara.');
            return;
        }

        const newRecord = {
            bil: recordCounter++,
            tarikh: tarikh,
            acara: acara,
            peringkat: peringkat,
            students: [...studentList]
        };

        savedRecords.push(newRecord);
        localStorage.setItem('student_pencapaian_2026', JSON.stringify(savedRecords));

        renderTable();

        // Clear Form
        studentList = [];
        renderStudentList();
        inputs.tarikh.value = '';
        inputs.acara.value = '';
        inputs.pencapaianUmum.value = '';
        inputs.tempNama.value = '';
        inputs.tempKelas.value = '';
        inputs.tempPencapaian.value = '';

        alert('Rekod berjaya ditambah ke jadual.');
    });

    // Clear All Records
    clearBtn?.addEventListener('click', () => {
        if (confirm('Adakah anda pasti mahu memadam semua rekod? Tindakan ini tidak boleh diundur.')) {
            savedRecords = [];
            recordCounter = 1;
            localStorage.removeItem('student_pencapaian_2026');
            renderTable();
            alert('Semua rekod telah dipadam.');
        }
    });

    // Export to CSV
    exportBtn?.addEventListener('click', () => {
        if (savedRecords.length === 0) {
            alert('Tiada data untuk dieksport.');
            return;
        }

        let csvContent = "BIL,TARIKH,NAMA MURID,KELAS,ACARA/PROGRAM,PERINGKAT,PENCAPAIAN\n";

        savedRecords.forEach(record => {
            record.students.forEach((student, idx) => {
                const row = [
                    idx === 0 ? record.bil : "",
                    idx === 0 ? `"${record.tarikh}"` : "",
                    `"${student.nama}"`,
                    `"${student.kelas}"`,
                    idx === 0 ? `"${record.acara}"` : "",
                    idx === 0 ? `"${record.peringkat}"` : "",
                    `"${student.pencapaian}"`
                ];
                csvContent += row.join(",") + "\n";
            });
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", "REKOD_PENCAPAIAN_MURID_2026.csv");
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // PDF Generation
    pdfBtn.addEventListener('click', async () => {
        const element = document.getElementById('pencapaian-paper');
        const filename = `REKOD_PENCAPAIAN_MURID_2026.pdf`;

        const opt = {
            margin: 10,
            filename: filename,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        const originalText = pdfBtn.innerText;
        pdfBtn.innerText = 'Menjana PDF...';
        pdfBtn.disabled = true;

        try {
            await html2pdf().set(opt).from(element).save();
        } catch (err) {
            console.error(err);
            alert('Ralat PDF');
        } finally {
            pdfBtn.innerText = originalText;
            pdfBtn.disabled = false;
        }
    });
});
