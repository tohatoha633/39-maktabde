const STORAGE_KEY = 'maktabData_v1';

const defaultData = {
    directors: [
        { username: 'login', password: 'parol', school: 'Test Maktab' },
        { username: 'abbos', password: 'abbos01', school: '39-maktab' }
    ],
    teachers: [],
    students: [],
    classes: [
        { id: 4001, name: '1-A', school: '39-maktab' },
        { id: 4002, name: '1-B', school: '39-maktab' },
        { id: 4003, name: '1-E', school: '39-maktab' },
        { id: 4004, name: '1-D', school: '39-maktab' },
        { id: 4005, name: '2-A', school: '39-maktab' },
        { id: 4006, name: '2-B', school: '39-maktab' },
        { id: 4007, name: '2-E', school: '39-maktab' },
        { id: 4008, name: '2-D', school: '39-maktab' },
        { id: 4009, name: '3-A', school: '39-maktab' },
        { id: 4010, name: '3-B', school: '39-maktab' },
        { id: 4011, name: '3-E', school: '39-maktab' },
        { id: 4012, name: '3-D', school: '39-maktab' },
        { id: 4013, name: '4-A', school: '39-maktab' },
        { id: 4014, name: '4-B', school: '39-maktab' },
        { id: 4015, name: '4-E', school: '39-maktab' },
        { id: 4016, name: '4-D', school: '39-maktab' },
        { id: 4017, name: '5-A', school: '39-maktab' },
        { id: 4018, name: '5-B', school: '39-maktab' },
        { id: 4019, name: '5-E', school: '39-maktab' },
        { id: 4020, name: '5-D', school: '39-maktab' },
        { id: 4021, name: '6-A', school: '39-maktab' },
        { id: 4022, name: '6-B', school: '39-maktab' },
        { id: 4023, name: '6-E', school: '39-maktab' },
        { id: 4024, name: '6-D', school: '39-maktab' },
        { id: 4025, name: '7-A', school: '39-maktab' },
        { id: 4026, name: '7-B', school: '39-maktab' },
        { id: 4027, name: '7-E', school: '39-maktab' },
        { id: 4028, name: '7-D', school: '39-maktab' },
        { id: 4029, "name": "8-A", "school": "39-maktab" },
        { id: 4030, "name": "8-B", "school": "39-maktab" },
        { id: 4031, "name": "8-E", "school": "39-maktab" },
        { id: 4032, "name": "8-D", "school": "39-maktab" },
        { id: 4033, "name": "9-A", "school": "39-maktab" },
        { id: 4034, "name": "9-B", "school": "39-maktab" },
        { id: 4035, "name": "9-E", "school": "39-maktab" },
        { id: 4036, "name": "9-D", "school": "39-maktab" },
        { id: 4037, "name": "10-A", "school": "39-maktab" },
        { id: 4038, "name": "10-B", "school": "39-maktab" },
        { id: 4039, "name": "10-E", "school": "39-maktab" },
        { id: 4040, "name": "10-D", "school": "39-maktab" },
        { id: 4041, "name": "11-A", "school": "39-maktab" },
        { id: 4042, "name": "11-B", "school": "39-maktab" },
        { id: 4043, "name": "11-E", "school": "39-maktab" },
        { id: 4044, "name": "11-D", "school": "39-maktab" }
    ],
    classTeachers: {},
    classStudents: {},
    studentCoins: {}
};

let systemData = {};
let currentUser = null;
let currentClass = null;
let editingTeacherId = null;
let editingStudentId = null;

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(systemData));
    } catch (err) {
        console.error('Save failed', err);
    }
    // Try to persist to server-side data.json if a local server is running
    try {
        if (typeof fetch === 'function') {
            fetch('/api/data', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(systemData)
            }).catch(() => {
                // ignore network errors (server may not be running)
            });
        }
    } catch (e) {
        // ignore
    }
}

function loadData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            systemData = JSON.parse(raw);
        } else {
            systemData = defaultData;
            saveData();
                // Prefer server API if available, else try static data.json
                (async () => {
                    try {
                        const apiResp = await fetch('/api/data');
                        if (apiResp && apiResp.ok) {
                            const d = await apiResp.json();
                            if (d && Object.keys(d).length) {
                                systemData = d;
                                saveData();
                                updateAllViews();
                                return;
                            }
                        }
                    } catch (e) {}

                    try {
                        const staticResp = await fetch('./data.json');
                        if (staticResp && staticResp.ok) {
                            const d2 = await staticResp.json();
                            if (d2) {
                                systemData = d2;
                                saveData();
                                updateAllViews();
                            }
                        }
                    } catch (e) {}
                })();
        }
    } catch (err) {
        console.error('Load failed', err);
        systemData = defaultData;
    }
}

function updateAllViews() {
    try { updateTeachersTable(); } catch(e) {}
    try { updateStudentsTable(); } catch(e) {}
    try { updateClassesGrid(); } catch(e) {}
    try { updateDirectorDashboard(); } catch(e) {}
    try { updateAllClassesTable(); } catch(e) {}
    try { updateAllDirectorsTable(); } catch(e) {}
    try { updateSchoolSelect(); } catch(e) {}
    try { updateTeacherDashboard(); } catch(e) {}
    try { updateTeacherClassesGrid(); } catch(e) {}
}

document.getElementById('loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Check admin
    if (username === 'ToHa_012' && password === 'tox1c___') {
        currentUser = { role: 'admin', username: username };
        document.getElementById('loginScreen').classList.remove('active');
        document.getElementById('adminPanel').style.display = 'block';
        document.getElementById('adminPanel').classList.add('active');
        showAdminDashboard();
        return;
    }
    
    const director = (systemData.directors || []).find(d => d.username === username && d.password === password);
    if (director) {
        currentUser = { role: 'director', username: username, school: director.school };
        document.getElementById('loginScreen').classList.remove('active');
        document.getElementById('directorPanel').classList.add('active');
        showDashboard();
        return;
    }
    const teacher = (systemData.teachers || []).find(t => t.login === username && t.password === password);
    if (teacher) {
        currentUser = { role: 'teacher', username: username, teacherId: teacher.id, teacherName: teacher.name };
        document.getElementById('loginScreen').classList.remove('active');
        document.getElementById('teacherPanel').classList.add('active');
        showTeacherDashboard();
        return;
    }
    document.getElementById('loginError').textContent = 'Login yoki parol noto\'g\'ri!';
});

function togglePasswordVisibility() {
    const input = document.getElementById('password');
    const button = document.querySelector('.toggle-password');
    if (input.type === 'password') {
        input.type = 'text';
        button.textContent = '👁️‍🗨️';
    } else {
        input.type = 'password';
        button.textContent = '👁️';
    }
}

// Toggle forms
function toggleAddTeacherForm() { 
    const form = document.getElementById('addTeacherForm');
    form.classList.toggle('hidden');
    if (form.classList.contains('hidden')) {
        editingTeacherId = null;
        document.getElementById('teacherForm').reset();
        document.querySelector('#teacherForm button[type="submit"]').textContent = "Qo'shish";
        document.querySelector('#addTeacherForm h3').textContent = "Yangi O'qituvchi Qo'shish";
    }
}
function toggleAddStudentForm() { 
    const form = document.getElementById('addStudentForm');
    form.classList.toggle('hidden');
    if (form.classList.contains('hidden')) {
        editingStudentId = null;
        document.getElementById('studentForm').reset();
        document.querySelector('#studentForm button[type="submit"]').textContent = "Qo'shish";
        document.querySelector('#addStudentForm h3').textContent = "O'quvchi Qo'shish";
    }
}
function toggleAddTeacherToClassForm() { document.getElementById('addTeacherToClassForm').classList.toggle('hidden'); }
document.getElementById('teacherForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const login = document.getElementById('teacherLogin').value;
    const password = document.getElementById('teacherPassword').value;
    const name = document.getElementById('teacherName').value;
    const surname = document.getElementById('teacherSurname').value;
    const father = document.getElementById('teacherFather').value;
    const subject = document.getElementById('subject').value;

    if (editingTeacherId) {
        const tIndex = systemData.teachers.findIndex(t => t.id === editingTeacherId);
        if (tIndex !== -1) {
            if ((systemData.teachers || []).some(t => t.id !== editingTeacherId && t.login === login && t.password === password)) {
                alert('Bunday login/parol mavjud!');
                return;
            }
            systemData.teachers[tIndex] = { ...systemData.teachers[tIndex], name, surname, father, subject, login, password };
            alert("O'qituvchi ma'lumotlari yangilandi!");
        }
    } else {
        if ((systemData.teachers || []).some(t => t.login === login && t.password === password)) {
            alert('Bunday login/parol mavjud!');
            return;
        }
        systemData.teachers.push({
            id: Date.now(),
            name, surname, father, subject, login, password
        });
    }
    
    saveData();
    updateTeachersTable();
    toggleAddTeacherForm();
    updateDirectorDashboard();
});

// Class form
document.getElementById('classForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const className = document.getElementById('className').value;
    const newClass = {
        id: Date.now(),
        name: className,
        school: currentUser?.school || 'Test Maktab'
    };
    systemData.classes.push(newClass);
    systemData.classTeachers[newClass.id] = [];
    systemData.classStudents[newClass.id] = [];
    saveData();
    document.getElementById('classForm').reset();
    updateClassesGrid();
    updateDirectorDashboard();
});

// Student form
document.getElementById('studentForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('studentName').value;
    const surname = document.getElementById('studentSurname').value;
    const father = document.getElementById('studentFather').value;

    if (editingStudentId) {
        const sIndex = systemData.students.findIndex(s => s.id === editingStudentId);
        if (sIndex !== -1) {
            systemData.students[sIndex] = { ...systemData.students[sIndex], name, surname, father };
            alert("O'quvchi ma'lumotlari yangilandi!");
        }
    } else {
        const student = {
            id: Date.now(),
            name, surname, father,
            classId: currentClass
        };
        systemData.students.push(student);
        if (!systemData.classStudents[currentClass]) systemData.classStudents[currentClass] = [];
        systemData.classStudents[currentClass].push(student.id);
        systemData.studentCoins[student.id] = 0;
    }
    saveData();
    updateClassStudentsTable();
    updateStudentsTable();
    toggleAddStudentForm();
    updateDirectorDashboard();
});

// Teacher to class form
document.getElementById('teacherToClassForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const teacher = (systemData.teachers || []).find(t => 
        t.login === document.getElementById('classTeacherLogin').value && 
        t.password === document.getElementById('classTeacherPassword').value
    );
    if (!teacher) { alert('O\'qituvchi topilmadi!'); return; }
    if (!systemData.classTeachers[currentClass]) systemData.classTeachers[currentClass] = [];
    if (!systemData.classTeachers[currentClass].find(t => t.id === teacher.id)) {
        systemData.classTeachers[currentClass].push({
            id: teacher.id, name: teacher.name, surname: teacher.surname,
            father: teacher.father, subject: teacher.subject
        });
    }
    saveData();
    updateClassTeachersTable();
    toggleAddTeacherToClassForm();
    e.target.reset();
});

// Add director form
document.getElementById('addDirectorForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const schoolName = document.getElementById('schoolName').value;
    const directorLogin = document.getElementById('directorLogin').value;
    const directorPassword = document.getElementById('directorPassword').value;
    if ((systemData.directors || []).some(d => d.username === directorLogin && d.password === directorPassword)) {
        alert('Bunday login/parol mavjud!');
        return;
    }
    systemData.directors.push({ username: directorLogin, password: directorPassword, school: schoolName });
    saveData();
    alert(`Direktor muvaffaqiyatli qo'shildi!`);
    e.target.reset();
});

// Navigation functions
function showDashboard() {
    updateActiveNav(0, 'directorPanel');
    updateDirectorDashboard();
}

function showTeachers() {
    updateActiveNav(1, 'directorPanel');
    updateTeachersTable();
}

function showStudents() {
    updateActiveNav(2, 'directorPanel');
    updateStudentsTable();
}

function showClasses() {
    updateActiveNav(3, 'directorPanel');
    updateClassesGrid();
}

function showAdminDashboard() {
    updateActiveNav(0, 'adminPanel');
}

function showTeacherDashboard() {
    updateActiveNav(0, 'teacherPanel');
    updateTeacherDashboard();
}

function showTeacherClasses() {
    updateActiveNav(1, 'teacherPanel');
    updateTeacherClassesGrid();
}

function showAllClasses() {
    updateActiveNav(1, 'adminPanel');
    updateAllClassesTable();
}

function showAllDirectors() {
    updateActiveNav(2, 'adminPanel');
    updateAllDirectorsTable();
}

function showAddDirector() {
    updateActiveNav(3, 'adminPanel');
}

function showAdminSchools() {
    updateActiveNav(4, 'adminPanel');
    updateSchoolSelect();
}

function updateActiveNav(index, panelId) {
    const navBtns = document.querySelectorAll(`#${panelId} .nav-btn`);
    const sections = document.querySelectorAll(`#${panelId} .content-section`);
    navBtns.forEach((btn, i) => btn.classList.toggle('active', i === index));
    sections.forEach((sec, i) => sec.classList.toggle('active', i === index));
}

function openClassPage(classId) {
    currentClass = classId;
    const cls = systemData.classes.find(c => c.id === classId);
    document.getElementById('classPageTitle').textContent = `${cls.name} Sinf Paneli`;
    document.getElementById('classOverviewTitle').textContent = `${cls.name} - Sinf ma'lumotlari`;
    
    // Faqat direktir uchun formalarni koʻrsatamiz
    const btnAddStudent = document.getElementById('btnAddStudent');
    const btnAddTeacher = document.getElementById('btnAddTeacher');
    if (currentUser?.role === 'director') {
        btnAddStudent.style.display = 'inline-block';
        btnAddTeacher.style.display = 'inline-block';
    } else {
        btnAddStudent.style.display = 'none';
        btnAddTeacher.style.display = 'none';
    }
    
    document.getElementById('directorPanel').classList.remove('active');
    document.getElementById('classPage').classList.add('active');
    updateClassStudentsTable();
    updateClassTeachersTable();
}

function openTeacherClassPage(classId) {
    currentClass = classId;
    const cls = systemData.classes.find(c => c.id === classId);
    document.getElementById('classPageTitle').textContent = `${cls.name} Sinf Paneli`;
    document.getElementById('classOverviewTitle').textContent = `${cls.name} - Sinf ma'lumotlari`;
    
    // O'qituvchi uchun formalarni yashiramiz
    document.getElementById('btnAddStudent').style.display = 'none';
    document.getElementById('btnAddTeacher').style.display = 'none';
    
    document.getElementById('teacherPanel').classList.remove('active');
    document.getElementById('classPage').classList.add('active');
    updateClassStudentsTable();
    updateClassTeachersTable();
}

function goBackToDirector() {
    currentClass = null;
    document.getElementById('classPage').classList.remove('active');
    if (currentUser?.role === 'teacher') {
        document.getElementById('teacherPanel').classList.add('active');
        showTeacherDashboard();
    } else if (currentUser?.role === 'admin') {
        document.getElementById('adminPanel').classList.add('active');
        showAllClasses();
    } else {
        document.getElementById('directorPanel').classList.add('active');
        showDashboard();
    }
}

function openAdminClassPage(classId) {
    currentClass = classId;
    const cls = systemData.classes.find(c => c.id === classId);
    document.getElementById('classPageTitle').textContent = `${cls.name} Sinf Paneli`;
    document.getElementById('classOverviewTitle').textContent = `${cls.name} - Sinf ma'lumotlari (Maktab: ${cls.school})`;
    
    // Admin uchun formalarni yashiramiz
    document.getElementById('btnAddStudent').style.display = 'none';
    document.getElementById('btnAddTeacher').style.display = 'none';
    
    document.getElementById('adminPanel').classList.remove('active');
    document.getElementById('classPage').classList.add('active');
    updateClassStudentsTable();
    updateClassTeachersTable();
}

function logout() {
    currentUser = null;
    currentClass = null;
    document.getElementById('loginForm').reset();
    document.getElementById('loginError').textContent = '';
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('adminPanel').style.display = 'none';
    document.getElementById('loginScreen').classList.add('active');
}

// Update functions
function updateDirectorDashboard() {
    const userClasses = systemData.classes.filter(c => c.school === (currentUser?.school || 'Test Maktab'));
    const classIds = userClasses.map(c => c.id);
    const userStudents = systemData.students.filter(s => classIds.includes(s.classId));
    document.getElementById('teacherCount').textContent = systemData.teachers.length;
    document.getElementById('studentCount').textContent = userStudents.length;
    document.getElementById('classCount').textContent = userClasses.length;
}

function updateTeacherDashboard() {
    const teacherClasses = systemData.classes.filter(c => 
        systemData.classTeachers[c.id]?.some(t => t.id === currentUser?.teacherId)
    );
    let totalStudents = 0;
    teacherClasses.forEach(cls => {
        totalStudents += (systemData.classStudents[cls.id] || []).length;
    });
    document.getElementById('teacherGreeting').textContent = `Xush kelibsiz, ${currentUser?.teacherName}!`;
    document.getElementById('teacherClassCount').textContent = teacherClasses.length;
    document.getElementById('teacherStudentCount').textContent = totalStudents;
    document.getElementById('teacherReadyCount').textContent = teacherClasses.length;
}

function updateTeacherClassesGrid() {
    const grid = document.getElementById('teacherClassesGrid');
    const noMessage = document.getElementById('teacherNoClassesMessage');
    grid.innerHTML = '';
    
    const teacherClasses = systemData.classes.filter(c => 
        systemData.classTeachers[c.id]?.some(t => t.id === currentUser?.teacherId)
    );
    
    if (teacherClasses.length === 0) {
        noMessage.style.display = 'block';
    } else {
        noMessage.style.display = 'none';
        teacherClasses.forEach(cls => {
            const count = (systemData.classStudents[cls.id] || []).length;
            grid.innerHTML += `<div class="class-card" onclick="openTeacherClassPage(${cls.id})"><h3>${cls.name}</h3><p>O'quvchilar: ${count}</p></div>`;
        });
    }
}

function updateTeachersTable() {
    const tbody = document.getElementById('teachersTableBody');
    const filterSelect = document.getElementById('teacherSubjectFilter');
    const searchInput = document.getElementById('teacherSearchInput');
    let filterSubject = '';

    if (filterSelect) {
        filterSubject = filterSelect.value;
        const subjects = [...new Set((systemData.teachers || []).map(t => t.subject).filter(s => s))].sort();
        const currentSelection = filterSubject;
        
        filterSelect.innerHTML = '<option value="">Barcha fanlar</option>';
        subjects.forEach(s => {
            const option = document.createElement('option');
            option.value = s;
            option.textContent = s;
            if (s === currentSelection) option.selected = true;
            filterSelect.appendChild(option);
        });
        filterSubject = filterSelect.value;
    }

    tbody.innerHTML = '';
    let teachers = systemData.teachers || [];
    if (filterSubject) {
        teachers = teachers.filter(t => t.subject === filterSubject);
    }

    if (searchInput) {
        const term = searchInput.value.toLowerCase();
        teachers = teachers.filter(t => 
            (t.name || '').toLowerCase().includes(term) || 
            (t.surname || '').toLowerCase().includes(term) ||
            (t.father || '').toLowerCase().includes(term)
        );
    }
    
    teachers.forEach((t, i) => {
        tbody.innerHTML += `<tr><td>${i + 1}</td><td>${t.name} ${t.surname} ${t.father}</td><td>${t.subject}</td><td><code>${t.login}</code></td><td><code>${t.password}</code></td><td><button class="btn btn-warning" style="margin-right:5px" onclick="editTeacher(${t.id})">O'zgartirish</button><button class="btn btn-danger" onclick="deleteTeacher(${t.id})">O'chirish</button></td></tr>`;
    });
}

function updateStudentsTable() {
    const tbody = document.getElementById('studentsTableBody');
    const filterSelect = document.getElementById('studentClassFilter');
    const searchInput = document.getElementById('studentSearchInput');
    
    // Joriy maktabga tegishli sinflarni olish
    const currentSchool = currentUser?.school || 'Test Maktab';
    const userClasses = (systemData.classes || []).filter(c => c.school === currentSchool);
    const userClassIds = userClasses.map(c => c.id);

    let filterClassId = '';

    if (filterSelect) {
        filterClassId = filterSelect.value;
        const currentSelection = filterClassId;
        
        filterSelect.innerHTML = '<option value="">Barcha sinflar</option>';
        // Sinflarni nomi bo'yicha saralash
        userClasses.sort((a, b) => a.name.localeCompare(b.name, undefined, {numeric: true})).forEach(c => {
            const option = document.createElement('option');
            option.value = c.id;
            option.textContent = c.name;
            if (String(c.id) === currentSelection) option.selected = true;
            filterSelect.appendChild(option);
        });
        filterClassId = filterSelect.value;
    }

    tbody.innerHTML = '';
    // Faqat shu maktabga tegishli va (agar tanlangan bo'lsa) filtrdagi sinf o'quvchilarini ko'rsatish
    let students = (systemData.students || []).filter(s => userClassIds.includes(s.classId));
    if (filterClassId) students = students.filter(s => String(s.classId) === filterClassId);

    if (searchInput) {
        const term = searchInput.value.toLowerCase();
        students = students.filter(s => 
            (s.name || '').toLowerCase().includes(term) || 
            (s.surname || '').toLowerCase().includes(term)
        );
    }

    students.forEach((s, i) => {
        const cls = userClasses.find(c => c.id === s.classId);
        tbody.innerHTML += `<tr><td>${i + 1}</td><td>${s.name} ${s.surname} ${s.father}</td><td>${cls?.name || 'N/A'}</td><td><button class="btn btn-danger" onclick="deleteStudent(${s.id})">O'chirish</button></td></tr>`;
    });
}

function updateClassesGrid() {
    const grid = document.getElementById('classesGrid');
    const noMessage = document.getElementById('noClassesMessage');
    grid.innerHTML = '';
    const userClasses = (systemData.classes || []).filter(c => c.school === (currentUser?.school || 'Test Maktab'));
    
    if (userClasses.length === 0) {
        if (noMessage) noMessage.style.display = 'block';
    } else {
        if (noMessage) noMessage.style.display = 'none';
        userClasses.forEach(cls => {
            const count = (systemData.classStudents[cls.id] || []).length;
            grid.innerHTML += `<div class="class-card" style="position:relative;cursor:pointer" onclick="openClassPage(${cls.id})">
                <button class="btn btn-warning" style="position:absolute;top:10px;right:95px;width:auto;padding:6px 10px;font-size:11px;z-index:10" onclick="editClass(${cls.id}, event)">Tahrirlash</button>
                <button class="btn btn-danger" style="position:absolute;top:10px;right:10px;width:auto;padding:6px 10px;font-size:11px;z-index:10" onclick="deleteClass(${cls.id}, event)">O'chirish</button>
                <h3>${cls.name}</h3>
                <p>O'quvchilar: ${count}</p>
            </div>`;
        });
    }
}

function updateClassStudentsTable() {
    const tbody = document.getElementById('classStudentsTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const studentIds = systemData.classStudents[currentClass] || [];
    const students = systemData.students.filter(s => studentIds.includes(s.id));
    students.forEach((s, i) => {
        const coins = systemData.studentCoins[s.id] || 0;
        // Faqat direktir o'chira oladi
        const editBtn = currentUser?.role === 'director' ? `<button class="btn btn-warning" style="margin-right:5px" onclick="editStudent(${s.id})">O'zgartirish</button>` : '';
        const deleteBtn = currentUser?.role === 'director' ? `<button class="btn btn-danger" onclick="deleteStudent(${s.id})">O'chirish</button>` : '';
        tbody.innerHTML += `<tr><td>${i + 1}</td><td>${s.name} ${s.surname} ${s.father}</td><td><div class="coin-controls"><span class="coin-display">💰 ${coins}</span><input type="number" id="coin-input-${s.id}" placeholder="±N" style="width:60px;padding:6px;border-radius:6px;border:1px solid #ddd;margin-left:6px" onkeypress="if(event.key==='Enter') addCoins(${s.id})" /></div></td><td>${editBtn}${deleteBtn}</td></tr>`;
    });
}

function updateClassTeachersTable() {
    const tbody = document.getElementById('classTeachersTableBody');
    tbody.innerHTML = '';
    const teachers = systemData.classTeachers[currentClass] || [];
    teachers.forEach((t, i) => {
        // Faqat direktir o'chira oladi
        const deleteBtn = currentUser?.role === 'director' ? `<button class="btn btn-danger" onclick="removeTeacherFromClass(${t.id})">O'chirish</button>` : '';
        tbody.innerHTML += `<tr><td>${i + 1}</td><td>${t.name} ${t.surname} ${t.father}</td><td>${t.subject}</td><td>${deleteBtn}</td></tr>`;
    });
}

function updateAllClassesTable() {
    const tbody = document.getElementById('allClassesTableBody');
    tbody.innerHTML = '';
    (systemData.classes || []).forEach((c, i) => {
        const count = (systemData.classStudents[c.id] || []).length;
        tbody.innerHTML += `<tr><td>${i + 1}</td><td>${c.name}</td><td>${c.school}</td><td>${count}</td><td><button class="btn btn-info" style="width: auto; padding: 8px 15px;" onclick="openAdminClassPage(${c.id})">Ko'rish</button></td></tr>`;
    });
}

function updateAllDirectorsTable() {
    const tbody = document.getElementById('allDirectorsTableBody');
    tbody.innerHTML = '';
    (systemData.directors || []).forEach((d, i) => {
        tbody.innerHTML += `<tr><td>${i + 1}</td><td>${d.school}</td><td><code>${d.username}</code></td><td><code>${d.password}</code></td><td><button class="btn btn-warning" style="width: auto; padding: 8px 15px;" onclick="editDirector(${i})">O'zgartirish</button><button class="btn btn-danger" onclick="deleteDirector(${i})">O'chirish</button></td></tr>`;
    });
}

// Delete and modify functions
function editTeacher(id) {
    const teacher = systemData.teachers.find(t => t.id === id);
    if (!teacher) return;
    
    document.getElementById('teacherName').value = teacher.name;
    document.getElementById('teacherSurname').value = teacher.surname;
    document.getElementById('teacherFather').value = teacher.father;
    document.getElementById('subject').value = teacher.subject;
    document.getElementById('teacherLogin').value = teacher.login;
    document.getElementById('teacherPassword').value = teacher.password;
    
    editingTeacherId = id;
    document.getElementById('addTeacherForm').classList.remove('hidden');
    document.querySelector('#teacherForm button[type="submit"]').textContent = "Saqlash";
    document.querySelector('#addTeacherForm h3').textContent = "O'qituvchini Tahrirlash";
}

function editStudent(id) {
    const student = systemData.students.find(s => s.id === id);
    if (!student) return;

    document.getElementById('studentName').value = student.name;
    document.getElementById('studentSurname').value = student.surname;
    document.getElementById('studentFather').value = student.father;

    editingStudentId = id;
    document.getElementById('addStudentForm').classList.remove('hidden');
    document.querySelector('#studentForm button[type="submit"]').textContent = "Saqlash";
    document.querySelector('#addStudentForm h3').textContent = "O'quvchini Tahrirlash";
}

function deleteTeacher(id) {
    systemData.teachers = (systemData.teachers || []).filter(t => t.id !== id);
    // remove teacher from any classTeachers lists
    Object.keys(systemData.classTeachers || {}).forEach(cid => {
        systemData.classTeachers[cid] = (systemData.classTeachers[cid] || []).filter(t => t.id !== id);
    });
    saveData();
    updateTeachersTable();
    updateDirectorDashboard();
}

function deleteStudent(id) {
    systemData.students = (systemData.students || []).filter(s => s.id !== id);
    delete systemData.studentCoins[id];
    Object.keys(systemData.classStudents || {}).forEach(cid => {
        systemData.classStudents[cid] = (systemData.classStudents[cid] || []).filter(sid => sid !== id);
    });
    saveData();
    updateClassStudentsTable();
    updateStudentsTable();
    if (currentUser?.role === 'director') updateDirectorDashboard();
    if (currentUser?.role === 'teacher') updateTeacherDashboard();
}

function changeCoin(id, amount) {
    if (!systemData.studentCoins[id] && systemData.studentCoins[id] !== 0) systemData.studentCoins[id] = 0;
    systemData.studentCoins[id] = (systemData.studentCoins[id] || 0) + amount;
    saveData();
    updateClassStudentsTable();
}

function addCoins(studentId) {
    const input = document.getElementById(`coin-input-${studentId}`);
    if (!input) return;
    const val = parseInt(input.value, 10);
    if (isNaN(val)) {
        alert('Raqam kiriting');
        return;
    }
    if (!systemData.studentCoins[studentId] && systemData.studentCoins[studentId] !== 0) systemData.studentCoins[studentId] = 0;
    systemData.studentCoins[studentId] = (systemData.studentCoins[studentId] || 0) + val;
    saveData();
    updateClassStudentsTable();
}

function removeTeacherFromClass(id) {
    systemData.classTeachers[currentClass] = (systemData.classTeachers[currentClass] || []).filter(t => t.id !== id);
    saveData();
    updateClassTeachersTable();
}

function editClass(classId, event) {
    if (event) event.stopPropagation();
    const cls = systemData.classes.find(c => c.id === classId);
    if (!cls) return;
    const newName = prompt("Sinf nomini o'zgartirish:", cls.name);
    if (newName && newName.trim()) {
        cls.name = newName.trim();
        saveData();
        updateClassesGrid();
        updateDirectorDashboard();
        updateAllClassesTable();
    }
}

function deleteClass(classId, event) {
    if (event) event.stopPropagation();
    if (confirm('Bu sinfni o\'chiramoqchi ekanini tasdiqlamoqmi?')) {
        systemData.classes = (systemData.classes || []).filter(c => c.id !== classId);
        delete systemData.classTeachers[classId];
        const studentsInClass = (systemData.classStudents[classId] || []);
        delete systemData.classStudents[classId];
        studentsInClass.forEach(sid => delete systemData.studentCoins[sid]);
        saveData();
        updateClassesGrid();
        updateDirectorDashboard();
        updateAllClassesTable();
    }
}

function deleteDirector(index) {
    if (confirm('Bu direktorni o\'chiramoqchi ekanini tasdiqlamoqmi?')) {
        systemData.directors.splice(index, 1);
        saveData();
        updateAllDirectorsTable();
    }
}

function editDirector(index) {
    const director = (systemData.directors || [])[index];
    const newPassword = prompt(`Direktor paroli o'zgartirish:\nMaktab: ${director.school}\nLogin: ${director.username}\nYangi parol:`, director.password);
    if (newPassword !== null && newPassword.trim() !== '') {
        director.password = newPassword;
        saveData();
        updateAllDirectorsTable();
        alert('Parol muvaffaqiyatli o\'zgartirildi!');
    }
}

function updateSchoolSelect() {
    const select = document.getElementById('schoolSelect');
    const schools = [...new Set(systemData.classes.map(c => c.school))];
    select.innerHTML = '<option value="">-- Maktab tanlamasdan --</option>';
    schools.forEach(school => {
        const option = document.createElement('option');
        option.value = school;
        option.textContent = school;
        select.appendChild(option);
    });
}

function showSelectedSchoolInfo() {
    const school = document.getElementById('schoolSelect').value;
    if (!school) {
        document.getElementById('schoolInfoContainer').style.display = 'none';
        return;
    }
    
    const schoolClasses = systemData.classes.filter(c => c.school === school);
    const classIds = schoolClasses.map(c => c.id);
    const schoolStudents = systemData.students.filter(s => classIds.includes(s.classId));
    
    document.getElementById('selectedSchoolName').textContent = school;
    document.getElementById('schoolClassCount').textContent = schoolClasses.length;
    document.getElementById('schoolTeacherCount').textContent = systemData.teachers.length;
    document.getElementById('schoolStudentCount').textContent = schoolStudents.length;
    
    updateSchoolStudentsTable(schoolStudents);
    document.getElementById('schoolInfoContainer').style.display = 'block';
}

function updateSchoolStudentsTable(students) {
    const tbody = document.getElementById('schoolStudentsTableBody');
    tbody.innerHTML = '';
    students.forEach((s, i) => {
        const coins = systemData.studentCoins[s.id] || 0;
        const cls = (systemData.classes || []).find(c => c.id === s.classId);
        tbody.innerHTML += `<tr><td>${i + 1}</td><td>${s.name} ${s.surname} ${s.father}</td><td>${cls?.name || 'N/A'}</td><td><div class="coin-controls"><span class="coin-display">💰 ${coins}</span><input type="number" id="admin-coin-input-${s.id}" placeholder="±N" style="width:60px;padding:6px;border-radius:6px;border:1px solid #ddd;margin-left:6px" onkeypress="if(event.key==='Enter') addAdminCoins(${s.id})" /></div></td><td></td></tr>`;
    });
}

function deleteSelectedSchool() {
    const select = document.getElementById('schoolSelect');
    const school = select?.value;
    if (!school) {
        alert('Iltimos, o\'chirilishi kerak bo\'lgan maktabni tanlang.');
        return;
    }
    if (!confirm(`\"${school}\" maktabini va unga tegishli barcha ma'lumotlarni o'chirishni tasdiqlaysizmi?`)) return;

    // Collect classes to remove
    const classesToRemove = (systemData.classes || []).filter(c => c.school === school).map(c => c.id);

    // Remove classes
    systemData.classes = (systemData.classes || []).filter(c => c.school !== school);

    // For each class, remove students, classStudents, classTeachers and studentCoins
    classesToRemove.forEach(cid => {
        const studentsInClass = systemData.classStudents?.[cid] || [];
        studentsInClass.forEach(sid => {
            systemData.students = (systemData.students || []).filter(s => s.id !== sid);
            if (systemData.studentCoins && systemData.studentCoins.hasOwnProperty(sid)) delete systemData.studentCoins[sid];
        });
        if (systemData.classStudents && systemData.classStudents.hasOwnProperty(cid)) delete systemData.classStudents[cid];
        if (systemData.classTeachers && systemData.classTeachers.hasOwnProperty(cid)) delete systemData.classTeachers[cid];
    });

    // Remove directors associated with this school
    systemData.directors = (systemData.directors || []).filter(d => d.school !== school);

    saveData();
    updateAllViews();
    updateSchoolSelect();
    alert(`${school} maktabi va unga tegishli ma'lumotlar muvaffaqiyatli o'chirildi.`);
}

function changeAdminCoin(id, amount) {
    if (!systemData.studentCoins[id]) systemData.studentCoins[id] = 0;
    systemData.studentCoins[id] = systemData.studentCoins[id] + amount;
    saveData();
    const school = document.getElementById('schoolSelect').value;
    const schoolClasses = (systemData.classes || []).filter(c => c.school === school);
    const classIds = schoolClasses.map(c => c.id);
    const schoolStudents = (systemData.students || []).filter(s => classIds.includes(s.classId));
    updateSchoolStudentsTable(schoolStudents);
}

function addAdminCoins(studentId) {
    const input = document.getElementById(`admin-coin-input-${studentId}`);
    if (!input) return;
    const val = parseInt(input.value, 10);
    if (isNaN(val)) {
        alert('Raqam kiriting');
        return;
    }
    if (!systemData.studentCoins[studentId]) systemData.studentCoins[studentId] = 0;
    systemData.studentCoins[studentId] = systemData.studentCoins[studentId] + val;
    saveData();
    const school = document.getElementById('schoolSelect').value;
    const schoolClasses = (systemData.classes || []).filter(c => c.school === school);
    const classIds = schoolClasses.map(c => c.id);
    const schoolStudents = (systemData.students || []).filter(s => classIds.includes(s.classId));
    updateSchoolStudentsTable(schoolStudents);
}

window.addEventListener('load', () => {
    loadData();
    updateAllViews();
    document.getElementById('loginScreen').classList.add('active');
});