/* ═══════════════════════════════════════════════════════════
<<<<<<< HEAD
   GyanGen — Full Supabase Integration
   ═══════════════════════════════════════════════════════════ */

const SUPABASE_URL = 'https://rnvcjvsaambddpkimzkb.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJudmNqdnNhYW1iZGRwa2ltemtiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUyMjAyOTcsImV4cCI6MjA5MDc5NjI5N30.r6api0LtwhUIW5C4lBWSrVE-ioPjamFMICeOnP2oFZs';
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON);
const GEMINI_API_KEY = 'AIzaSyCY4W9yQJmAPv3ZotwPlMkBZz9fA-CULhs';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

// ── State ─────────────────────────────────────────────────
let currentProfile = null;
let currentRole = null;
let currentClassId = null;
let currentClassData = null;
let quizState = { quizId: null, questions: [], qIndex: 0, answers: [], startTime: null, timerId: null, timeLeft: 300, questionTimes: [], questionStartTime: null };
let activeStatChart = null;
let studentClassesCache = [];
let realtimeChannel = null;
const navStack = [];

// ── Init ──────────────────────────────────────────────────
=======
   GyanGen — Core Application Logic
   ═══════════════════════════════════════════════════════════ */

// ── Dummy Data ────────────────────────────────────────────
const CLASSES = [
    { id:'cls1', name:'Mathematics',  subject:'Mathematics',  teacher:'Dr. Sharma',  topics:['Fractions','Algebra','Geometry','Arithmetic'], progress:72, color:'#6C63FF' },
    { id:'cls2', name:'Science',      subject:'Science',      teacher:'Mrs. Gupta',   topics:['Physics','Chemistry','Biology'],                progress:58, color:'#00D2FF' },
    { id:'cls3', name:'English',      subject:'English',      teacher:'Mr. Patel',    topics:['Grammar','Literature','Comprehension'],          progress:85, color:'#00C853' },
];

const STUDENTS = [
    { id:'stu1', name:'Rahul Verma'  },
    { id:'stu2', name:'Priya Singh'  },
    { id:'stu3', name:'Amit Kumar'   },
    { id:'stu4', name:'Sneha Patel'  },
    { id:'stu5', name:'Vikram Reddy' },
];

const CONFUSION_DATA = {
    stu1: { Fractions:0.85, Algebra:0.30, Geometry:0.50, Arithmetic:0.20, Physics:0.60, Chemistry:0.35, Biology:0.25, Grammar:0.15, Literature:0.40, Comprehension:0.20 },
    stu2: { Fractions:0.10, Algebra:0.15, Geometry:0.20, Arithmetic:0.05, Physics:0.12, Chemistry:0.08, Biology:0.10, Grammar:0.05, Literature:0.18, Comprehension:0.07 },
    stu3: { Fractions:0.65, Algebra:0.70, Geometry:0.40, Arithmetic:0.55, Physics:0.45, Chemistry:0.72, Biology:0.30, Grammar:0.60, Literature:0.25, Comprehension:0.50 },
    stu4: { Fractions:0.30, Algebra:0.50, Geometry:0.75, Arithmetic:0.10, Physics:0.55, Chemistry:0.25, Biology:0.65, Grammar:0.20, Literature:0.35, Comprehension:0.15 },
    stu5: { Fractions:0.45, Algebra:0.20, Geometry:0.35, Arithmetic:0.80, Physics:0.70, Chemistry:0.40, Biology:0.15, Grammar:0.55, Literature:0.10, Comprehension:0.45 },
};

const QUIZZES = {
    cls1: {
        title: 'Mathematics Mid-Term Quiz',
        questions: [
            { qId:'1', text:'What is 1/2 + 1/3?', options:['2/5','5/6','3/5','1/6'], correct:1, topic:'Fractions' },
            { qId:'2', text:'Simplify: 3x + 2x', options:['5x','6x','5x²','6'], correct:0, topic:'Algebra' },
            { qId:'3', text:'Area of a circle with radius 7 is:', options:['44 sq units','154 sq units','22 sq units','49π sq units'], correct:3, topic:'Geometry' },
            { qId:'4', text:'What is 15% of 200?', options:['20','25','30','35'], correct:2, topic:'Arithmetic' },
            { qId:'5', text:'Solve for x: 2x + 5 = 15', options:['x = 5','x = 10','x = 7','x = 3'], correct:0, topic:'Algebra' },
        ]
    },
    cls2: {
        title: 'Science Weekly Assessment',
        questions: [
            { qId:'1', text:'What is the SI unit of force?', options:['Joule','Newton','Watt','Pascal'], correct:1, topic:'Physics' },
            { qId:'2', text:'Chemical formula of water?', options:['H2O2','HO','H2O','OH2'], correct:2, topic:'Chemistry' },
            { qId:'3', text:'Mitochondria is known as:', options:['Brain','Powerhouse','Kitchen','Wall'], correct:1, topic:'Biology' },
            { qId:'4', text:'Speed of light is approximately:', options:['3×10⁶ m/s','3×10⁸ m/s','3×10¹⁰ m/s','3×10⁴ m/s'], correct:1, topic:'Physics' },
            { qId:'5', text:'Which gas do plants absorb?', options:['O₂','N₂','CO₂','H₂'], correct:2, topic:'Biology' },
        ]
    },
    cls3: {
        title: 'English Grammar & Comprehension',
        questions: [
            { qId:'1', text:'Choose the correct form: She ___ to school daily.', options:['go','goes','going','gone'], correct:1, topic:'Grammar' },
            { qId:'2', text:'"To be or not to be" is from:', options:['Romeo and Juliet','Hamlet','Macbeth','Othello'], correct:1, topic:'Literature' },
            { qId:'3', text:'The synonym of "benevolent" is:', options:['Cruel','Kind','Sad','Angry'], correct:1, topic:'Comprehension' },
            { qId:'4', text:'Identify the noun: "The cat sat on the mat."', options:['sat','on','cat','the'], correct:2, topic:'Grammar' },
            { qId:'5', text:'A metaphor is:', options:['A comparison using "like"','A direct comparison','An exaggeration','A contradiction'], correct:1, topic:'Literature' },
        ]
    }
};

const OCR_SAMPLE = {
    rawText: `The area of a tringle is 1/2 × base × hight.
A sqare has four equal sides and four right angles.
The perimeter of a rectangle = 2(l + b).
Pythagoras theorum: a² + b² = c²
The circumfrence of a circle = 2πr.`,
    errors: [
        { wrong: 'tringle', correct: 'triangle', line: 1 },
        { wrong: 'hight', correct: 'height', line: 1 },
        { wrong: 'sqare', correct: 'square', line: 2 },
        { wrong: 'theorum', correct: 'theorem', line: 4 },
        { wrong: 'circumfrence', correct: 'circumference', line: 5 },
    ]
};

// ── State ─────────────────────────────────────────────────
const navStack = [];
let currentRole = null;
let currentUser = null;
let currentClassId = null;
let quizState = { classId:null, qIndex:0, answers:[], startTime:null, timerId:null, timeLeft:300 };
let confusedCount = 0;

// ── Initialization ────────────────────────────────────────
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
lucide.createIcons();

function createFloatingIcons() {
    const bg = document.getElementById('bgIcons');
<<<<<<< HEAD
    const names = ['pi-square', 'flask-conical', 'book-open', 'atom', 'binary', 'graduation-cap', 'microscope', 'calculator', 'globe', 'brain-circuit', 'pencil', 'library', 'dna', 'sigma', 'test-tube', 'ruler', 'compass', 'shapes', 'star', 'aperture'];
    const variants = ['antigravity', 'antigravity2', 'antigravity3'];
=======
    const names = ['pi-square','flask-conical','book-open','atom','binary','graduation-cap',
        'microscope','calculator','globe','brain-circuit','pencil','library',
        'dna','sigma','test-tube','ruler','compass','shapes','star','aperture'];
    const variants = ['antigravity','antigravity2','antigravity3'];
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
    for (let i = 0; i < 36; i++) {
        const el = document.createElement('i');
        el.setAttribute('data-lucide', names[i % names.length]);
        el.classList.add('icon-float');
<<<<<<< HEAD
        const t = Math.random() * 95, l = Math.random() * 95, s = Math.random() * 24 + 16;
        const d = Math.random() * 12 + 8, dl = -(Math.random() * d);
        el.style.cssText = `top:${t}%;left:${l}%;width:${s}px;height:${s}px;animation:${variants[i % 3]} ${d.toFixed(1)}s ease-in-out ${dl.toFixed(1)}s infinite;`;
=======
        const t = Math.random()*95, l = Math.random()*95, s = Math.random()*24+16;
        const d = Math.random()*12+8, dl = -(Math.random()*d);
        el.style.cssText = `top:${t}%;left:${l}%;width:${s}px;height:${s}px;animation:${variants[i%3]} ${d.toFixed(1)}s ease-in-out ${dl.toFixed(1)}s infinite;`;
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
        bg.appendChild(el);
    }
    lucide.createIcons();
}

<<<<<<< HEAD
// ── Loading & Toast ───────────────────────────────────────
function showLoading(on) {
    document.getElementById('loadingOverlay').classList.toggle('active', on);
}

function showToast(msg, type = 'info') {
    const c = document.getElementById('toastContainer');
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'alert-circle' : 'info';
    t.innerHTML = `<i data-lucide="${icon}"></i> ${msg}`;
    c.appendChild(t); lucide.createIcons();
    setTimeout(() => { t.style.animation = 'toastOut 0.3s ease forwards'; setTimeout(() => t.remove(), 300); }, 3000);
}

function showError(id, msg) {
    const el = document.getElementById(id);
    el.textContent = msg; el.style.display = 'flex';
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
}
function clearErrors() {
    ['loginError', 'registerError', 'joinError', 'createClassError', 'createQuizError'].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.textContent = ''; el.style.display = 'none'; }
    });
}

// ── Modal ─────────────────────────────────────────────────
function openModal(id) { document.getElementById(id).classList.add('active'); lucide.createIcons(); clearErrors(); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }
function closeModalOnOverlay(e) { if (e.target === e.currentTarget) e.target.classList.remove('active'); }

// ── Color Picker ──────────────────────────────────────────
let selectedColor = '#6C63FF';
function selectColor(el) {
    document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('selected'));
    el.classList.add('selected');
    selectedColor = el.dataset.color;
}

// ══════════════════════════════════════════════════════════
// NAVIGATION
// ══════════════════════════════════════════════════════════
const BACK_HIDDEN = ['landingPage', 'studentDashboard', 'teacherDashboard'];

function showSection(sectionId) {
=======
// ═══════════════════════════════════════════════════════════
// AI ENGINE: Confusion Detection
// ═══════════════════════════════════════════════════════════
function calculateConfusionScore(accuracy, avgTime, repeatMistakes) {
    let score = 0.0;
    if (accuracy < 0.6) score += 0.4;
    else if (accuracy < 0.8) score += 0.2;
    if (avgTime > 60) score += 0.3;
    else if (avgTime > 30) score += 0.15;
    score += Math.min(repeatMistakes * 0.1, 0.3);
    return Math.min(score, 1.0);
}

function getConfusionLevel(score) {
    if (score > 0.7) return { level:'HIGH_CONFUSION', color:'#FF5252', label:'High' };
    if (score > 0.4) return { level:'PARTIAL_UNDERSTANDING', color:'#FFB300', label:'Partial' };
    return { level:'UNDERSTOOD', color:'#00C853', label:'Clear' };
}

function getConfusionColor(score) {
    if (score > 0.7) return '#FF5252';
    if (score > 0.4) return '#FFB300';
    return '#00C853';
}

function generateStudentInsight(confusionMap) {
    const weak = Object.entries(confusionMap).filter(([,v]) => v > 0.6).map(([k]) => k);
    const strong = Object.entries(confusionMap).filter(([,v]) => v <= 0.2).map(([k]) => k);
    if (weak.length === 0) return 'Great job! You are mastering all your topics. Keep up the excellent work! 🌟';
    let msg = `Focus needed on: <strong>${weak.join(', ')}</strong>. Try practicing 2-3 more questions per topic.`;
    if (strong.length > 0) msg += ` You're doing great in ${strong.join(', ')}! 💪`;
    return msg;
}

// ═══════════════════════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════════════════════
const BACK_HIDDEN = ['landingPage','studentDashboard','teacherDashboard'];

function showSection(sectionId) {
    // Hide everything
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
    document.getElementById('authFlow').style.display = 'none';
    document.getElementById('studentDashboard').style.display = 'none';
    document.getElementById('teacherDashboard').style.display = 'none';
    document.getElementById('backBtn').style.display = 'none';

<<<<<<< HEAD
    if (['landingPage', 'roleSelection', 'authSection'].includes(sectionId)) {
        document.getElementById('authFlow').style.display = 'flex';
        document.querySelectorAll('.auth-flow section').forEach(s => s.classList.remove('active'));
        document.getElementById(sectionId).classList.add('active');
        if (!BACK_HIDDEN.includes(sectionId)) document.getElementById('backBtn').style.display = 'flex';
=======
    if (['landingPage','roleSelection','authSection'].includes(sectionId)) {
        document.getElementById('authFlow').style.display = 'flex';
        document.querySelectorAll('.auth-flow section').forEach(s => s.classList.remove('active'));
        document.getElementById(sectionId).classList.add('active');
        if (!BACK_HIDDEN.includes(sectionId)) {
            document.getElementById('backBtn').style.display = 'flex';
        }
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
    } else if (sectionId === 'studentDashboard') {
        document.getElementById('studentDashboard').style.display = 'grid';
        document.getElementById('bgIcons').style.display = 'none';
    } else if (sectionId === 'teacherDashboard') {
        document.getElementById('teacherDashboard').style.display = 'grid';
        document.getElementById('bgIcons').style.display = 'none';
    }
}

<<<<<<< HEAD
function goBack() { if (navStack.length) { showSection(navStack.pop()); } }

document.getElementById('getStartedBtn').addEventListener('click', () => {
    navStack.length = 0; navStack.push('landingPage'); showSection('roleSelection');
=======
function goBack() {
    if (!navStack.length) return;
    const prev = navStack.pop();
    showSection(prev);
}

// ── Auth Flow Navigation ─────────────────────────────────
document.getElementById('getStartedBtn').addEventListener('click', () => {
    navStack.length = 0;
    navStack.push('landingPage');
    showSection('roleSelection');
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
});

function selectRole(role) {
    currentRole = role;
    document.getElementById('authTitle').innerText = role === 'student' ? 'Student Login' : 'Teacher Login';
<<<<<<< HEAD
    clearErrors(); toggleAuthMode('login');
    navStack.push('roleSelection'); showSection('authSection');
}

// ══════════════════════════════════════════════════════════
// AUTH (Supabase)
// ══════════════════════════════════════════════════════════
=======
    clearErrors();
    toggleAuthMode('login');
    navStack.push('roleSelection');
    showSection('authSection');
}

// ── Auth ──────────────────────────────────────────────────
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
function toggleAuthMode(mode) {
    document.getElementById('loginForm').classList.toggle('hidden', mode === 'register');
    document.getElementById('registerForm').classList.toggle('hidden', mode !== 'register');
    clearErrors();
}
<<<<<<< HEAD
=======

function clearErrors() {
    ['loginError','registerError'].forEach(id => {
        const el = document.getElementById(id);
        el.textContent = ''; el.style.display = 'none';
    });
}

>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
function togglePass(inputId, btn) {
    const input = document.getElementById(inputId);
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.querySelector('i').setAttribute('data-lucide', isHidden ? 'eye-off' : 'eye');
    lucide.createIcons();
}

<<<<<<< HEAD
async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const pass = document.getElementById('regPass').value;
    const confirm = document.getElementById('regConfirm').value;
    if (pass.length < 6) return showError('registerError', '⚠ Password must be at least 6 characters.');
    if (pass !== confirm) return showError('registerError', '⚠ Passwords do not match.');
    showLoading(true);
    const { data, error } = await sb.auth.signUp({ email, password: pass, options: { data: { name, role: currentRole } } });
    showLoading(false);
    if (error) return showError('registerError', '⚠ ' + error.message);
    if (data.user && data.session) {
        await loadProfile(data.user);
        enterDashboard();
    } else if (data.user && !data.session) {
        showToast('Check your email to confirm your account, then login.', 'info');
        toggleAuthMode('login');
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const pass = document.getElementById('loginPass').value;
    showLoading(true);
    const { data, error } = await sb.auth.signInWithPassword({ email, password: pass });
    showLoading(false);
    if (error) return showError('loginError', '⚠ ' + error.message);
    await loadProfile(data.user);
    enterDashboard();
}

async function loadProfile(user) {
    const { data } = await sb.from('profiles').select('*').eq('id', user.id).single();
    currentProfile = data || { id: user.id, name: user.user_metadata?.name || 'User', role: user.user_metadata?.role || 'student', email: user.email };
    currentRole = currentProfile.role;
}

function enterDashboard() {
    navStack.length = 0;
    if (currentRole === 'student') {
        document.getElementById('stuUserName').innerText = currentProfile.name;
        document.getElementById('stuWelcome').innerText = `Welcome back, ${currentProfile.name.split(' ')[0]} 👋`;
        document.getElementById('stuAvatar').innerText = currentProfile.name.charAt(0).toUpperCase();
        showSection('studentDashboard');
        renderStudentHome();
    } else {
        document.getElementById('tchUserName').innerText = currentProfile.name;
        document.getElementById('tchWelcome').innerText = `Teacher Dashboard 👋`;
        document.getElementById('tchAvatar').innerText = currentProfile.name.charAt(0).toUpperCase();
        showSection('teacherDashboard');
        renderTeacherHome();
        setupRealtimeSignals();
    }
    lucide.createIcons();
}

async function handleLogout() {
    await sb.auth.signOut();
    if (realtimeChannel) { sb.removeChannel(realtimeChannel); realtimeChannel = null; }
    currentProfile = null; navStack.length = 0;
    document.getElementById('bgIcons').style.display = 'block';
    showSection('landingPage');
}

// ══════════════════════════════════════════════════════════
// CONFUSION ENGINE
// ══════════════════════════════════════════════════════════
function calcConfusion(accuracy, avgTime, repeatMistakes) {
    let s = 0; if (accuracy < 0.6) s += 0.4; else if (accuracy < 0.8) s += 0.2;
    if (avgTime > 60) s += 0.3; else if (avgTime > 30) s += 0.15;
    s += Math.min(repeatMistakes * 0.1, 0.3); return Math.min(s, 1);
}
function confusionLevel(score) {
    if (score > 0.7) return { label: 'High', color: '#FF5252' };
    if (score > 0.4) return { label: 'Partial', color: '#FFB300' };
    return { label: 'Clear', color: '#00C853' };
}
function confusionColor(score) { return score > 0.7 ? '#FF5252' : score > 0.4 ? '#FFB300' : '#00C853'; }

// ══════════════════════════════════════════════════════════
// STUDENT VIEWS
// ══════════════════════════════════════════════════════════
function switchStudentView(viewId, navEl) {
    document.querySelectorAll('#studentDashboard .view').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    if (navEl) {
        document.querySelectorAll('#studentDashboard .nav-item:not(.logout)').forEach(n => n.classList.remove('active'));
        navEl.classList.add('active');
    }
    lucide.createIcons();
}

async function renderStudentHome() {
    const { data: enrollments } = await sb.from('class_enrollments').select('class_id').eq('student_id', currentProfile.id);
    const classIds = enrollments?.map(e => e.class_id) || [];

    let classes = [];
    if (classIds.length > 0) {
        const { data } = await sb.from('classes').select('*').in('id', classIds);
        classes = data || [];
        const tIds = [...new Set(classes.map(c => c.teacher_id))];
        if (tIds.length) {
            const { data: teachers } = await sb.from('profiles').select('id,name').in('id', tIds);
            const tm = {}; teachers?.forEach(t => tm[t.id] = t.name);
            classes.forEach(c => c.teacher_name = tm[c.teacher_id] || 'Teacher');
        }
    }
    studentClassesCache = classes;

    // Sidebar classes
    const sidebarList = document.getElementById('sidebarClassList');
    if (sidebarList) {
        sidebarList.innerHTML = classes.length ? classes.map(c => `<div class="nav-class-item" onclick="openStudentClass('${c.id}')"><span class="nav-class-dot" style="background:${c.color || '#6C63FF'}"></span>${c.name}</div>`).join('') : '<div style="padding:4px 16px;font-size:0.78rem;color:var(--text-secondary)">No classes</div>';
    }
=======
function showError(id, msg) {
    const el = document.getElementById(id);
    el.textContent = msg; el.style.display = 'flex';
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
}

function getUsers() { return JSON.parse(localStorage.getItem('gg_users') || '[]'); }
function saveUsers(u) { localStorage.setItem('gg_users', JSON.stringify(u)); }
function saveSession(u) { localStorage.setItem('gg_session', JSON.stringify(u)); }
function getSession() { return JSON.parse(localStorage.getItem('gg_session') || 'null'); }

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim().toLowerCase();
    const pass = document.getElementById('regPass').value;
    const confirm = document.getElementById('regConfirm').value;

    if (pass.length < 6) return showError('registerError', '⚠ Password must be at least 6 characters.');
    if (pass !== confirm) return showError('registerError', '⚠ Passwords do not match.');

    const users = getUsers();
    if (users.find(u => u.email === email)) return showError('registerError', '⚠ Account already exists.');

    const newUser = { name, email, password: pass, role: currentRole };
    users.push(newUser);
    saveUsers(users);
    saveSession(newUser);
    enterDashboard(newUser);
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const pass = document.getElementById('loginPass').value;
    const users = getUsers();
    const user = users.find(u => u.email === email);

    if (!user) return showError('loginError', '⚠ User not found. Please register first.');
    if (user.password !== pass) return showError('loginError', '⚠ Incorrect password.');
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e

    // Populate doubt class selector
    const dSel = document.getElementById('doubtClassSelect');
    if (dSel) dSel.innerHTML = '<option value="">Select Class</option>' + classes.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    const { data: attempts } = await sb.from('quiz_attempts').select('*').eq('student_id', currentProfile.id);
    const totalAttempts = attempts?.length || 0;
    const avgConfusion = totalAttempts > 0 ? (attempts.reduce((a, b) => a + b.confusion_score, 0) / totalAttempts).toFixed(2) : '—';

    // Streak calculation
    const streak = calcStreak(attempts);

    document.getElementById('statClasses').textContent = classes.length;
    document.getElementById('statStreak').textContent = streak;
    document.getElementById('statQuizzes').textContent = totalAttempts;
    document.getElementById('statConfusion').textContent = avgConfusion;

    if (totalAttempts === 0) {
        document.getElementById('stuInsightText').innerHTML = 'Join a class and take quizzes to see AI insights about your learning! 🚀';
    } else {
        const weakTopics = getWeakTopics(attempts);
        document.getElementById('stuInsightText').innerHTML = weakTopics.length > 0
            ? `Focus on: <strong>${weakTopics.join(', ')}</strong>. Practice more problems in these areas.`
            : 'Great job! You\'re performing well across all topics. Keep it up! 🌟';
    }

    const container = document.getElementById('stuClassList');
    if (classes.length === 0) {
        container.innerHTML = '<div class="empty-state glass-card"><i data-lucide="book-open"></i><p>No classes yet. Click <strong>Join Class</strong> to get started!</p></div>';
    } else {
        container.innerHTML = classes.map(cls => {
            const color = cls.color || '#6C63FF';
            return `<div class="class-card glass-card" onclick="openStudentClass('${cls.id}')" style="border-left-color:${color}">
                <div class="class-card-header"><h4>${cls.name}</h4><span class="class-subject-badge">${cls.subject}</span></div>
                <p class="class-card-teacher"><i data-lucide="user" style="width:14px;height:14px;display:inline"></i> ${cls.teacher_name || 'Teacher'}</p>
            </div>`;
        }).join('');
    }
    lucide.createIcons();
    renderAllQuizList(classIds);
    renderDoubts();
}

<<<<<<< HEAD
function calcStreak(attempts) {
    if (!attempts?.length) return 0;
    const days = [...new Set(attempts.map(a => new Date(a.completed_at).toDateString()))].sort((a, b) => new Date(b) - new Date(a));
    let streak = 0;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for (let i = 0; i < days.length; i++) {
        const d = new Date(days[i]); d.setHours(0, 0, 0, 0);
        const expected = new Date(today); expected.setDate(expected.getDate() - i);
        if (d.getTime() === expected.getTime()) streak++; else break;
    }
    return streak;
}

function toggleStatChart(type) {
    const panel = document.getElementById('statChartPanel');
    if (activeStatChart === type) { panel.innerHTML = ''; activeStatChart = null; return; }
    activeStatChart = type;
    if (type === 'streak') renderStreakChart(panel);
    else if (type === 'quizzes') renderQuizChart(panel);
    else if (type === 'confusion') renderConfusionChart(panel);
    else if (type === 'classes') renderClassesChart(panel);
}

async function renderStreakChart(panel) {
    const { data: attempts } = await sb.from('quiz_attempts').select('completed_at').eq('student_id', currentProfile.id).order('completed_at', { ascending: true });
    const dayMap = {}; attempts?.forEach(a => { const d = new Date(a.completed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); dayMap[d] = (dayMap[d] || 0) + 1; });
    const labels = Object.keys(dayMap).slice(-7), vals = labels.map(l => dayMap[l]);
    const max = Math.max(...vals, 1);
    panel.innerHTML = `<div class="stat-chart-panel glass-card"><h4><i data-lucide="flame"></i> Activity (Last 7 Days)</h4><div class="chart-bar-container">${labels.map((l, i) => `<div class="chart-bar-wrapper"><div class="chart-bar" style="height:${(vals[i] / max) * 100}%"><span class="chart-bar-value">${vals[i]}</span></div><span class="chart-bar-label">${l}</span></div>`).join('')}</div></div>`;
    lucide.createIcons();
}

async function renderQuizChart(panel) {
    const { data: attempts } = await sb.from('quiz_attempts').select('score,total,completed_at').eq('student_id', currentProfile.id).order('completed_at', { ascending: true }).limit(10);
    if (!attempts?.length) { panel.innerHTML = '<div class="stat-chart-panel glass-card"><p style="color:var(--text-secondary)">No quiz data yet.</p></div>'; return; }
    const labels = attempts.map((_, i) => `Q${i + 1}`), vals = attempts.map(a => Math.round(a.score / a.total * 100)), max = 100;
    panel.innerHTML = `<div class="stat-chart-panel glass-card"><h4><i data-lucide="target"></i> Quiz Scores</h4><div class="chart-bar-container">${labels.map((l, i) => `<div class="chart-bar-wrapper"><div class="chart-bar" style="height:${vals[i]}%;background:linear-gradient(180deg,${vals[i] >= 80 ? '#00C853' : '#FFB300'},${vals[i] >= 80 ? '#69F0AE' : '#FFE082'})"><span class="chart-bar-value">${vals[i]}%</span></div><span class="chart-bar-label">${l}</span></div>`).join('')}</div></div>`;
    lucide.createIcons();
}

async function renderConfusionChart(panel) {
    const { data: attempts } = await sb.from('quiz_attempts').select('confusion_score,completed_at').eq('student_id', currentProfile.id).order('completed_at', { ascending: true }).limit(10);
    if (!attempts?.length) { panel.innerHTML = '<div class="stat-chart-panel glass-card"><p style="color:var(--text-secondary)">No data yet.</p></div>'; return; }
    const vals = attempts.map(a => a.confusion_score), max = 1;
    panel.innerHTML = `<div class="stat-chart-panel glass-card"><h4><i data-lucide="brain"></i> Confusion Trend</h4><div class="chart-bar-container">${vals.map((v, i) => { const c = v > 0.7 ? '#FF5252' : v > 0.4 ? '#FFB300' : '#00C853'; return `<div class="chart-bar-wrapper"><div class="chart-bar" style="height:${(v / max) * 100}%;background:${c}"><span class="chart-bar-value">${v.toFixed(2)}</span></div><span class="chart-bar-label">#${i + 1}</span></div>`; }).join('')}</div></div>`;
    lucide.createIcons();
}

function renderClassesChart(panel) {
    const cls = studentClassesCache;
    if (!cls.length) { panel.innerHTML = '<div class="stat-chart-panel glass-card"><p style="color:var(--text-secondary)">No classes joined.</p></div>'; return; }
    panel.innerHTML = `<div class="stat-chart-panel glass-card"><h4><i data-lucide="book-open"></i> Your Classes</h4>${cls.map(c => `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--glass-border)"><span class="nav-class-dot" style="background:${c.color || '#6C63FF'}"></span><strong style="font-size:0.9rem">${c.name}</strong><span style="font-size:0.78rem;color:var(--text-secondary);margin-left:auto">${c.subject}</span></div>`).join('')}</div>`;
    lucide.createIcons();
}

async function getWeakTopics(attempts) {
    // Get answers for all attempts
    const aIds = attempts.map(a => a.id);
    if (!aIds.length) return [];
    const { data: answers } = await sb.from('quiz_answers').select('*, quiz_questions(topic)').in('attempt_id', aIds);
    if (!answers?.length) return [];
    const topicStats = {};
    answers.forEach(a => {
        const topic = a.quiz_questions?.topic || 'General';
        if (!topicStats[topic]) topicStats[topic] = { correct: 0, total: 0 };
        topicStats[topic].total++;
        if (a.is_correct) topicStats[topic].correct++;
    });
    return Object.entries(topicStats).filter(([, s]) => s.total > 0 && (s.correct / s.total) < 0.5).map(([t]) => t);
}

async function openStudentClass(classId) {
    currentClassId = classId;
    showLoading(true);
    const { data: cls } = await sb.from('classes').select('*').eq('id', classId).single();
    const { data: teacher } = await sb.from('profiles').select('name').eq('id', cls.teacher_id).single();
    const { data: topics } = await sb.from('topics').select('*').eq('class_id', classId).order('sort_order');
    currentClassData = { ...cls, teacher_name: teacher?.name || 'Teacher', topics: topics || [] };

    document.getElementById('classDetailTitle').textContent = cls.name;
    document.getElementById('classDetailTeacher').textContent = `${teacher?.name || 'Teacher'} • ${topics?.length || 0} Topics`;

    await renderClassOverview();
    await renderClassQuizzes();
    switchClassTab('overview', document.querySelector('.tab'));
    switchStudentView('stuClassDetail');
    showLoading(false);
}

function switchClassTab(tabName, tabEl) {
    document.querySelectorAll('#stuClassDetail .tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('#stuClassDetail .tab-content').forEach(t => t.classList.remove('active'));
    if (tabEl) tabEl.classList.add('active');
    document.getElementById('tab' + tabName.charAt(0).toUpperCase() + tabName.slice(1)).classList.add('active');
}

async function renderClassOverview() {
    const topics = currentClassData.topics;
    if (!topics.length) {
        document.getElementById('stuHeatmap').innerHTML = '<p style="color:var(--text-secondary)">No topics yet.</p>';
        document.getElementById('gaugeValue').textContent = '—';
        document.getElementById('gaugeLabel').textContent = 'N/A';
        document.getElementById('suggestionList').innerHTML = '<p style="color:var(--text-secondary)">Take quizzes to get suggestions.</p>';
        return;
    }

    // Get quiz answers for this class
    const { data: quizzes } = await sb.from('quizzes').select('id').eq('class_id', currentClassId);
    const qIds = quizzes?.map(q => q.id) || [];
    let topicConfusion = {};
    topics.forEach(t => topicConfusion[t.name] = { correct: 0, total: 0 });

    if (qIds.length) {
        const { data: myAttempts } = await sb.from('quiz_attempts').select('id').eq('student_id', currentProfile.id).in('quiz_id', qIds);
        const aIds = myAttempts?.map(a => a.id) || [];
        if (aIds.length) {
            const { data: answers } = await sb.from('quiz_answers').select('*, quiz_questions(topic)').in('attempt_id', aIds);
            answers?.forEach(a => {
                const topic = a.quiz_questions?.topic;
                if (topic && topicConfusion[topic] !== undefined) {
                    topicConfusion[topic].total++;
                    if (a.is_correct) topicConfusion[topic].correct++;
                }
            });
        }
    }

    // Compute confusion scores
    const confScores = {};
    Object.entries(topicConfusion).forEach(([t, s]) => {
        confScores[t] = s.total > 0 ? 1 - (s.correct / s.total) : 0;
    });

    const avgScore = Object.values(confScores).length > 0 ? Object.values(confScores).reduce((a, b) => a + b, 0) / Object.values(confScores).length : 0;
    const level = confusionLevel(avgScore);

    // Gauge
    const circle = document.getElementById('gaugeCircle');
    const circ = 2 * Math.PI * 52;
    circle.style.strokeDashoffset = circ * (1 - avgScore);
=======
function handleGoogleSignIn() {
    // Mock Google Sign-In — create a demo user
    const demoUser = { name: 'Demo User', email: 'demo@gyangen.ai', password: 'demo123', role: currentRole };
    const users = getUsers();
    if (!users.find(u => u.email === demoUser.email)) { users.push(demoUser); saveUsers(users); }
    saveSession(demoUser);
    enterDashboard(demoUser);
}

function enterDashboard(user) {
    currentUser = user;
    navStack.length = 0;

    if (user.role === 'student') {
        document.getElementById('stuUserName').innerText = user.name;
        document.getElementById('stuWelcome').innerText = `Welcome back, ${user.name.split(' ')[0]} 👋`;
        document.getElementById('stuAvatar').innerText = user.name.charAt(0).toUpperCase();
        showSection('studentDashboard');
        renderStudentHome();
    } else {
        document.getElementById('tchUserName').innerText = user.name;
        document.getElementById('tchWelcome').innerText = `Teacher Dashboard 👋`;
        document.getElementById('tchAvatar').innerText = user.name.charAt(0).toUpperCase();
        showSection('teacherDashboard');
        renderTeacherHome();
    }
    lucide.createIcons();
}

function handleLogout() {
    localStorage.removeItem('gg_session');
    currentUser = null;
    navStack.length = 0;
    document.getElementById('bgIcons').style.display = 'block';
    showSection('landingPage');
}

// ═══════════════════════════════════════════════════════════
// STUDENT VIEWS
// ═══════════════════════════════════════════════════════════
function switchStudentView(viewId, navEl) {
    document.querySelectorAll('#studentDashboard .view').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    if (navEl) {
        document.querySelectorAll('#studentDashboard .nav-item:not(.logout)').forEach(n => n.classList.remove('active'));
        navEl.classList.add('active');
    }
    lucide.createIcons();
}

function renderStudentHome() {
    // Stats
    const stuId = 'stu1'; // Current student simulated as Rahul
    const allScores = Object.values(CONFUSION_DATA[stuId]);
    const avgConfusion = (allScores.reduce((a,b) => a+b, 0) / allScores.length).toFixed(2);
    document.getElementById('statConfusion').textContent = avgConfusion;

    // Insight
    document.getElementById('stuInsightText').innerHTML = generateStudentInsight(CONFUSION_DATA[stuId]);

    // Class list
    const container = document.getElementById('stuClassList');
    container.innerHTML = CLASSES.map(cls => `
        <div class="class-card glass-card" onclick="openStudentClass('${cls.id}')" style="border-left-color:${cls.color}">
            <div class="class-card-header">
                <h4>${cls.name}</h4>
                <span class="class-subject-badge">${cls.subject}</span>
            </div>
            <p class="class-card-teacher"><i data-lucide="user" style="width:14px;height:14px;display:inline"></i> ${cls.teacher}</p>
            <div class="class-progress">
                <div class="class-progress-label"><span>Progress</span><span>${cls.progress}%</span></div>
                <div class="progress-bar"><div class="progress-fill" style="width:${cls.progress}%"></div></div>
            </div>
            <div class="class-topic-chips">${cls.topics.map(t => `<span class="topic-chip">${t}</span>`).join('')}</div>
        </div>
    `).join('');
    lucide.createIcons();

    // Render all quizzes list
    renderAllQuizList();
    renderDoubts();
}

function openStudentClass(classId) {
    currentClassId = classId;
    const cls = CLASSES.find(c => c.id === classId);
    document.getElementById('classDetailTitle').textContent = cls.name;
    document.getElementById('classDetailTeacher').textContent = `${cls.teacher} • ${cls.topics.length} Topics`;

    renderClassOverview(cls);
    renderClassQuizzes(cls);
    switchClassTab('overview', document.querySelector('.tab'));
    switchStudentView('stuClassDetail');
}

function switchClassTab(tabName, tabEl) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    if (tabEl) tabEl.classList.add('active');
    else document.querySelector(`.tab[onclick*="${tabName}"]`).classList.add('active');
    document.getElementById('tab' + tabName.charAt(0).toUpperCase() + tabName.slice(1)).classList.add('active');
}

function renderClassOverview(cls) {
    const stuId = 'stu1';
    const classConfusion = {};
    cls.topics.forEach(t => {
        classConfusion[t] = CONFUSION_DATA[stuId][t] || 0;
    });
    const avgScore = Object.values(classConfusion).reduce((a,b) => a+b, 0) / cls.topics.length;
    const level = getConfusionLevel(avgScore);

    // Gauge
    const circle = document.getElementById('gaugeCircle');
    const circumference = 2 * Math.PI * 52; // r=52
    const offset = circumference * (1 - avgScore);
    circle.style.strokeDashoffset = offset;
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
    circle.style.stroke = level.color;
    document.getElementById('gaugeValue').textContent = avgScore.toFixed(2);
    document.getElementById('gaugeValue').style.color = level.color;
    document.getElementById('gaugeLabel').textContent = level.label;
    document.getElementById('gaugeLabel').style.color = level.color;

    // Heatmap
<<<<<<< HEAD
    document.getElementById('stuHeatmap').innerHTML = Object.entries(confScores).map(([t, score]) => {
        const c = confusionColor(score);
        return `<div class="heatmap-cell" style="background:${c}20;border:1px solid ${c}30"><div class="heatmap-topic">${t}</div><div class="heatmap-score" style="color:${c}">${score.toFixed(2)}</div></div>`;
    }).join('');

    // Suggestions
    const sorted = Object.entries(confScores).sort((a, b) => b[1] - a[1]);
    document.getElementById('suggestionList').innerHTML = sorted.map(([topic, score]) => {
        const lvl = confusionLevel(score);
        const chip = score > 0.7 ? 'chip-high' : score > 0.4 ? 'chip-medium' : 'chip-low';
        const sug = score > 0.7 ? `Practice more ${topic} problems.` : score > 0.4 ? `Review ${topic} notes.` : `${topic} looks solid!`;
        return `<div class="suggestion-item"><span class="suggestion-chip ${chip}">${lvl.label}</span><span>${sug}</span></div>`;
    }).join('') || '<p style="color:var(--text-secondary)">Take quizzes to see suggestions.</p>';
}

async function renderClassQuizzes() {
    const { data: quizzes } = await sb.from('quizzes').select('*, quiz_questions(id)').eq('class_id', currentClassId);
    const container = document.getElementById('classQuizList');
    if (!quizzes?.length) {
        container.innerHTML = '<p style="color:var(--text-secondary)">No quizzes available yet.</p>';
        return;
    }
    container.innerHTML = quizzes.map(q => `
        <div class="quiz-card glass-card" onclick="startQuiz('${q.id}')">
            <h4>${q.title}</h4><p>${q.quiz_questions?.length || 0} Questions • ${currentClassData.subject}</p>
            <div class="quiz-card-footer"><span><i data-lucide="clock"></i> ${Math.floor(q.time_limit / 60)} min</span><span><i data-lucide="zap"></i> AI-Graded</span></div>
        </div>`).join('');
    lucide.createIcons();
}

async function renderAllQuizList(classIds) {
    const container = document.getElementById('allQuizList');
    if (!classIds?.length) { container.innerHTML = '<div class="empty-state glass-card"><i data-lucide="file-question"></i><p>Join a class to see available quizzes.</p></div>'; lucide.createIcons(); return; }
    const { data: quizzes } = await sb.from('quizzes').select('*, quiz_questions(id), classes(name,subject)').in('class_id', classIds);
    if (!quizzes?.length) { container.innerHTML = '<div class="empty-state glass-card"><i data-lucide="file-question"></i><p>No quizzes available yet.</p></div>'; lucide.createIcons(); return; }
    container.innerHTML = quizzes.map(q => `
        <div class="quiz-card glass-card" onclick="startQuiz('${q.id}')">
            <h4>${q.title}</h4><p>${q.quiz_questions?.length || 0} Questions • ${q.classes?.subject || ''}</p>
            <div class="quiz-card-footer"><span><i data-lucide="clock"></i> ${Math.floor((q.time_limit || 300) / 60)} min</span><span><i data-lucide="zap"></i> AI-Graded</span></div>
        </div>`).join('');
    lucide.createIcons();
}

async function renderDoubts() {
    // Submitted doubts
    const subContainer = document.getElementById('submittedDoubtsList');
    if (subContainer) {
        const { data: myDoubts } = await sb.from('doubts').select('*, classes(name)').eq('student_id', currentProfile.id).order('created_at', { ascending: false });
        if (!myDoubts?.length) {
            subContainer.innerHTML = '<div class="glass-card" style="padding:20px;text-align:center;color:var(--text-secondary)">No doubts submitted yet.</div>';
        } else {
            subContainer.innerHTML = myDoubts.map(d => {
                const badge = d.status === 'answered' ? '<span class="answer-badge badge-answered">Answered</span>' : '<span class="answer-badge badge-pending">Pending</span>';
                return `<div class="doubt-item glass-card" style="border-left-color:${d.status === 'answered' ? 'var(--success)' : 'var(--warning)'}">
                    <div class="doubt-icon" style="background:${d.status === 'answered' ? 'rgba(0,200,83,0.1);color:var(--success)' : 'rgba(255,179,0,0.1);color:var(--warning)'}"><i data-lucide="${d.status === 'answered' ? 'check-circle' : 'clock'}"></i></div>
                    <div class="doubt-info" style="flex:1"><h4>${d.question}</h4><p>${d.classes?.name || 'Class'} ${d.topic ? '• ' + d.topic : ''} • ${timeAgo(d.created_at)}</p>
                    ${badge}
                    ${d.answer ? `<div class="doubt-answer-text">💬 ${d.answer}</div>` : ''}</div></div>`;
            }).join('');
        }
    }

    // Quiz confusion doubts
    const container = document.getElementById('doubtsList');
    const { data: attempts } = await sb.from('quiz_attempts').select('id').eq('student_id', currentProfile.id);
    if (!attempts?.length) { container.innerHTML = '<div class="glass-card" style="padding:32px;text-align:center"><p>Take quizzes to see your confusion areas! 🎯</p></div>'; lucide.createIcons(); return; }
    const aIds = attempts.map(a => a.id);
    const { data: answers } = await sb.from('quiz_answers').select('*, quiz_questions(topic)').in('attempt_id', aIds);
    const topicStats = {};
    answers?.forEach(a => {
        const t = a.quiz_questions?.topic || 'General';
        if (!topicStats[t]) topicStats[t] = { correct: 0, total: 0 };
        topicStats[t].total++; if (a.is_correct) topicStats[t].correct++;
    });
    const doubts = Object.entries(topicStats).map(([t, s]) => ({ topic: t, confusion: s.total > 0 ? 1 - (s.correct / s.total) : 0 })).filter(d => d.confusion > 0.3).sort((a, b) => b.confusion - a.confusion);
    if (!doubts.length) { container.innerHTML = '<div class="glass-card" style="padding:32px;text-align:center"><p>No doubts flagged! You\'re doing great! 🎉</p></div>'; lucide.createIcons(); return; }
    container.innerHTML = doubts.map(d => {
        const lvl = confusionLevel(d.confusion);
        return `<div class="doubt-item glass-card" style="border-left-color:${lvl.color}">
            <div class="doubt-icon" style="background:${lvl.color}20;color:${lvl.color}"><i data-lucide="help-circle"></i></div>
            <div class="doubt-info"><h4>${d.topic}</h4><p>Confusion: ${lvl.label}</p></div>
            <div class="doubt-score" style="color:${lvl.color}">${d.confusion.toFixed(2)}</div></div>`;
=======
    const heatmap = document.getElementById('stuHeatmap');
    heatmap.innerHTML = cls.topics.map(t => {
        const score = classConfusion[t];
        const color = getConfusionColor(score);
        const bg = color + '20';
        return `<div class="heatmap-cell" style="background:${bg};border:1px solid ${color}30">
            <div class="heatmap-topic">${t}</div>
            <div class="heatmap-score" style="color:${color}">${score.toFixed(2)}</div>
        </div>`;
    }).join('');

    // Suggestions
    const suggestions = document.getElementById('suggestionList');
    const sorted = Object.entries(classConfusion).sort((a,b) => b[1]-a[1]);
    suggestions.innerHTML = sorted.map(([topic, score]) => {
        const lvl = getConfusionLevel(score);
        const chipClass = score > 0.7 ? 'chip-high' : score > 0.4 ? 'chip-medium' : 'chip-low';
        const suggestion = score > 0.7 ? `Practice more ${topic} problems. Try flashcards.`
            : score > 0.4 ? `Review ${topic} notes. You're almost there!`
            : `${topic} looks solid. Keep it up!`;
        return `<div class="suggestion-item">
            <span class="suggestion-chip ${chipClass}">${lvl.label}</span>
            <span>${suggestion}</span>
        </div>`;
    }).join('');
}

function renderClassQuizzes(cls) {
    const quiz = QUIZZES[cls.id];
    if (!quiz) {
        document.getElementById('classQuizList').innerHTML = '<p style="color:var(--text-secondary)">No quizzes available yet.</p>';
        return;
    }
    document.getElementById('classQuizList').innerHTML = `
        <div class="quiz-card glass-card" onclick="startQuiz('${cls.id}')">
            <h4>${quiz.title}</h4>
            <p>${quiz.questions.length} Questions • ${cls.subject}</p>
            <div class="quiz-card-footer">
                <span><i data-lucide="clock"></i> 5 min</span>
                <span><i data-lucide="zap"></i> AI-Graded</span>
            </div>
        </div>
    `;
    lucide.createIcons();
}

function renderAllQuizList() {
    const container = document.getElementById('allQuizList');
    container.innerHTML = CLASSES.map(cls => {
        const quiz = QUIZZES[cls.id];
        if (!quiz) return '';
        return `<div class="quiz-card glass-card" onclick="startQuiz('${cls.id}')">
            <h4>${quiz.title}</h4>
            <p>${quiz.questions.length} Questions • ${cls.subject}</p>
            <div class="quiz-card-footer">
                <span><i data-lucide="clock"></i> 5 min</span>
                <span><i data-lucide="zap"></i> AI-Graded</span>
            </div>
        </div>`;
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
    }).join('');
    lucide.createIcons();
}

<<<<<<< HEAD
async function submitDoubt() {
    const q = document.getElementById('doubtInput').value.trim();
    const classId = document.getElementById('doubtClassSelect').value;
    if (!q) { showToast('Please type a question.', 'error'); return; }
    if (!classId) { showToast('Please select a class.', 'error'); return; }
    const { error } = await sb.from('doubts').insert({ student_id: currentProfile.id, class_id: classId, question: q });
    if (error) { showToast('Error: ' + error.message, 'error'); return; }
    document.getElementById('doubtInput').value = '';
    showToast('Doubt submitted! Your teacher will answer soon.', 'success');
    renderDoubts();
}

// Join Class
async function joinClass() {
    const code = document.getElementById('joinCodeInput').value.trim().toUpperCase();
    if (code.length < 4) return showError('joinError', '⚠ Please enter a valid join code.');
    showLoading(true);
    const { data: cls, error } = await sb.from('classes').select('id,name').eq('join_code', code).single();
    if (error || !cls) { showLoading(false); return showError('joinError', '⚠ Invalid join code. Check with your teacher.'); }
    const { error: enrollErr } = await sb.from('class_enrollments').insert({ class_id: cls.id, student_id: currentProfile.id });
    showLoading(false);
    if (enrollErr) {
        if (enrollErr.code === '23505') return showError('joinError', '⚠ You are already enrolled in this class.');
        return showError('joinError', '⚠ ' + enrollErr.message);
    }
    closeModal('joinClassModal');
    showToast(`Joined "${cls.name}" successfully!`, 'success');
    document.getElementById('joinCodeInput').value = '';
    renderStudentHome();
}

// ══════════════════════════════════════════════════════════
// QUIZ ENGINE
// ══════════════════════════════════════════════════════════
async function startQuiz(quizId) {
    showLoading(true);
    const { data: quiz } = await sb.from('quizzes').select('*').eq('id', quizId).single();
    const { data: questions } = await sb.from('quiz_questions').select('*').eq('quiz_id', quizId).order('sort_order');
    showLoading(false);
    if (!questions?.length) { showToast('This quiz has no questions yet.', 'error'); return; }
    quizState = { quizId, questions, qIndex: 0, answers: new Array(questions.length).fill(-1), startTime: Date.now(), timerId: null, timeLeft: quiz.time_limit || 300, questionTimes: new Array(questions.length).fill(0), questionStartTime: Date.now() };
=======
function renderDoubts() {
    const stuId = 'stu1';
    const doubts = Object.entries(CONFUSION_DATA[stuId])
        .filter(([,v]) => v > 0.4)
        .sort((a,b) => b[1]-a[1]);

    const container = document.getElementById('doubtsList');
    container.innerHTML = doubts.map(([topic, score]) => {
        const lvl = getConfusionLevel(score);
        return `<div class="doubt-item glass-card" style="border-left-color:${lvl.color}">
            <div class="doubt-icon" style="background:${lvl.color}20;color:${lvl.color}"><i data-lucide="help-circle"></i></div>
            <div class="doubt-info">
                <h4>${topic}</h4>
                <p>Confusion level: ${lvl.label}</p>
            </div>
            <div class="doubt-score" style="color:${lvl.color}">${score.toFixed(2)}</div>
        </div>`;
    }).join('');

    if (doubts.length === 0) {
        container.innerHTML = '<div class="glass-card" style="padding:32px;text-align:center"><p>No doubts flagged! You\'re doing great! 🎉</p></div>';
    }
    lucide.createIcons();
}

// ═══════════════════════════════════════════════════════════
// QUIZ ENGINE
// ═══════════════════════════════════════════════════════════
function startQuiz(classId) {
    const quiz = QUIZZES[classId];
    if (!quiz) return;
    quizState = {
        classId, qIndex: 0,
        answers: new Array(quiz.questions.length).fill(-1),
        startTime: Date.now(), timerId: null, timeLeft: 300
    };
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
    document.getElementById('quizActiveTitle').textContent = quiz.title;
    renderQuizQuestion();
    startQuizTimer();
    switchStudentView('stuQuizActive');
}

function renderQuizQuestion() {
<<<<<<< HEAD
    const q = quizState.questions[quizState.qIndex];
    const opts = typeof q.options === 'string' ? JSON.parse(q.options) : q.options;
    const letters = ['A', 'B', 'C', 'D'];
    document.getElementById('quizQuestionArea').innerHTML = `
        <span class="quiz-topic-badge">${q.topic || 'General'}</span>
        <div class="quiz-question-text">Q${quizState.qIndex + 1}. ${q.question_text}</div>
        <div class="quiz-options">${opts.map((opt, i) => `
            <div class="quiz-option ${quizState.answers[quizState.qIndex] === i ? 'selected' : ''}" onclick="selectQuizOption(${i})">
                <span class="quiz-option-letter">${letters[i]}</span><span>${opt}</span>
            </div>`).join('')}
        </div>`;
    const total = quizState.questions.length;
=======
    const quiz = QUIZZES[quizState.classId];
    const q = quiz.questions[quizState.qIndex];
    const letters = ['A','B','C','D'];

    document.getElementById('quizQuestionArea').innerHTML = `
        <span class="quiz-topic-badge">${q.topic}</span>
        <div class="quiz-question-text">Q${quizState.qIndex + 1}. ${q.text}</div>
        <div class="quiz-options">
            ${q.options.map((opt, i) => `
                <div class="quiz-option ${quizState.answers[quizState.qIndex] === i ? 'selected' : ''}"
                     onclick="selectQuizOption(${i})">
                    <span class="quiz-option-letter">${letters[i]}</span>
                    <span>${opt}</span>
                </div>
            `).join('')}
        </div>
    `;

    const total = quiz.questions.length;
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
    document.getElementById('quizCounter').textContent = `${quizState.qIndex + 1} / ${total}`;
    document.getElementById('quizProgressFill').style.width = `${((quizState.qIndex + 1) / total) * 100}%`;
    document.getElementById('quizPrevBtn').style.visibility = quizState.qIndex === 0 ? 'hidden' : 'visible';
    document.getElementById('quizNextBtn').textContent = quizState.qIndex === total - 1 ? 'Submit ✓' : 'Next →';
}

<<<<<<< HEAD
function recordQuestionTime() {
    if (quizState.questionStartTime) {
        quizState.questionTimes[quizState.qIndex] += (Date.now() - quizState.questionStartTime) / 1000;
    }
}

function selectQuizOption(idx) { quizState.answers[quizState.qIndex] = idx; renderQuizQuestion(); }
function quizPrev() { if (quizState.qIndex > 0) { recordQuestionTime(); quizState.qIndex--; quizState.questionStartTime = Date.now(); renderQuizQuestion(); } }
function quizNext() { recordQuestionTime(); if (quizState.qIndex < quizState.questions.length - 1) { quizState.qIndex++; quizState.questionStartTime = Date.now(); renderQuizQuestion(); } else submitQuiz(); }
=======
function selectQuizOption(idx) {
    quizState.answers[quizState.qIndex] = idx;
    renderQuizQuestion();
}

function quizPrev() {
    if (quizState.qIndex > 0) { quizState.qIndex--; renderQuizQuestion(); }
}

function quizNext() {
    const quiz = QUIZZES[quizState.classId];
    if (quizState.qIndex < quiz.questions.length - 1) {
        quizState.qIndex++;
        renderQuizQuestion();
    } else {
        submitQuiz();
    }
}
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e

function startQuizTimer() {
    if (quizState.timerId) clearInterval(quizState.timerId);
    quizState.timerId = setInterval(() => {
        quizState.timeLeft--;
<<<<<<< HEAD
        const m = Math.floor(quizState.timeLeft / 60), s = quizState.timeLeft % 60;
        document.getElementById('quizTimerText').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
=======
        const m = Math.floor(quizState.timeLeft / 60);
        const s = quizState.timeLeft % 60;
        document.getElementById('quizTimerText').textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
        if (quizState.timeLeft <= 0) submitQuiz();
    }, 1000);
}

<<<<<<< HEAD
async function submitQuiz() {
    recordQuestionTime();
    clearInterval(quizState.timerId);
    const qs = quizState.questions;
    let correct = 0;
    const elapsed = Math.floor((Date.now() - quizState.startTime) / 1000);
    const results = [];
    const avgQTime = quizState.questionTimes.reduce((a, b) => a + b, 0) / qs.length;
    const hesitationThreshold = Math.max(avgQTime * 2, 30);

    qs.forEach((q, i) => {
        const opts = typeof q.options === 'string' ? JSON.parse(q.options) : q.options;
        const isC = quizState.answers[i] === q.correct_index;
        if (isC) correct++;
        const qTime = Math.round(quizState.questionTimes[i]);
        const isHesitation = qTime > hesitationThreshold;
        results.push({ qId: q.id, question: q.question_text, topic: q.topic, isCorrect: isC, userAnswer: quizState.answers[i] >= 0 ? opts[quizState.answers[i]] : 'Skipped', correctAnswer: opts[q.correct_index], timeSpent: qTime, isHesitation });
    });

    const accuracy = correct / qs.length;
    const hesitationCount = results.filter(r => r.isHesitation).length;
    const confScore = calcConfusion(accuracy, elapsed / qs.length, results.filter(r => !r.isCorrect).length + hesitationCount * 0.5);
    const pct = Math.round(accuracy * 100);

    const { data: attempt } = await sb.from('quiz_attempts').insert({ quiz_id: quizState.quizId, student_id: currentProfile.id, score: correct, total: qs.length, time_taken: elapsed, confusion_score: confScore }).select().single();
    if (attempt) {
        const answerRows = results.map(r => ({ attempt_id: attempt.id, question_id: r.qId, selected_index: quizState.answers[qs.findIndex(q => q.id === r.qId)], is_correct: r.isCorrect }));
        await sb.from('quiz_answers').insert(answerRows);
        const timeRows = results.map(r => ({ attempt_id: attempt.id, question_id: r.qId, time_spent: r.timeSpent, is_hesitation: r.isHesitation }));
        await sb.from('quiz_question_times').insert(timeRows).then(() => { }).catch(() => { });
    }

=======
function submitQuiz() {
    clearInterval(quizState.timerId);
    const quiz = QUIZZES[quizState.classId];
    const qs = quiz.questions;
    let correct = 0;
    const elapsed = Math.floor((Date.now() - quizState.startTime) / 1000);
    const results = [];

    qs.forEach((q, i) => {
        const isCorrect = quizState.answers[i] === q.correct;
        if (isCorrect) correct++;
        results.push({ question: q.text, topic: q.topic, isCorrect, userAnswer: quizState.answers[i] >= 0 ? q.options[quizState.answers[i]] : 'Skipped', correctAnswer: q.options[q.correct] });
    });

    const accuracy = correct / qs.length;
    const avgTime = elapsed / qs.length;
    const repeatedMistakes = results.filter(r => !r.isCorrect).length;
    const confusionScore = calculateConfusionScore(accuracy, avgTime, repeatedMistakes);
    const pct = Math.round(accuracy * 100);

    // Render results
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
    document.getElementById('resultIcon').textContent = pct >= 80 ? '🎉' : pct >= 50 ? '💪' : '📚';
    document.getElementById('resultTitle').textContent = pct >= 80 ? 'Excellent!' : pct >= 50 ? 'Good Effort!' : 'Keep Practicing!';
    document.getElementById('resultSubtitle').textContent = `You scored ${pct}% on this quiz`;
    document.getElementById('resultPct').textContent = `${pct}%`;
    document.getElementById('resultCorrect').textContent = correct;
    document.getElementById('resultWrong').textContent = qs.length - correct;
    const min = Math.floor(elapsed / 60), sec = elapsed % 60;
<<<<<<< HEAD
    document.getElementById('resultTime').textContent = `${min}:${String(sec).padStart(2, '0')}`;

    const resultCircle = document.getElementById('resultCircle');
    const circ = 2 * Math.PI * 52;
    resultCircle.style.stroke = pct >= 80 ? '#00C853' : pct >= 50 ? '#FFB300' : '#FF5252';
    resultCircle.style.strokeDashoffset = circ;
    setTimeout(() => { resultCircle.style.strokeDashoffset = circ * (1 - accuracy); }, 200);

    const weakT = [...new Set(results.filter(r => !r.isCorrect).map(r => r.topic))];
    const strongT = [...new Set(results.filter(r => r.isCorrect).map(r => r.topic))];
    const hesitationTopics = [...new Set(results.filter(r => r.isHesitation).map(r => r.topic))];
    document.getElementById('resultFeedback').innerHTML = `
        <h4><i data-lucide="sparkles"></i> AI Feedback</h4>
        <p>Confusion Score: <strong style="color:${confusionColor(confScore)}">${confScore.toFixed(2)}</strong> (${confusionLevel(confScore).label})</p>
        ${weakT.length ? `<p>⚠️ Focus on: <strong>${weakT.join(', ')}</strong></p>` : ''}
        ${strongT.length ? `<p>✅ Strong in: <strong>${strongT.join(', ')}</strong></p>` : ''}
        ${hesitationTopics.length ? `<p>⏱️ Hesitation detected in: <strong>${hesitationTopics.join(', ')}</strong> — these concepts may need review</p>` : ''}
        <p>💡 Review mistakes below and try again for mastery.</p>`;

    document.getElementById('resultBreakdown').innerHTML = results.map((r, i) => `
        <div class="result-q-item"><div class="result-q-icon ${r.isCorrect ? 'correct' : 'wrong'}"><i data-lucide="${r.isCorrect ? 'check' : 'x'}"></i></div>
        <div class="result-q-text"><strong>Q${i + 1}. ${r.question}</strong><span>Your answer: ${r.userAnswer} ${r.isCorrect ? '' : `• Correct: ${r.correctAnswer}`}</span>
        <span class="time-badge"><i data-lucide="clock"></i> ${r.timeSpent}s</span>
        ${r.isHesitation ? '<span class="hesitation-badge"><i data-lucide="alert-triangle"></i> Hesitation</span>' : ''}</div></div>`).join('');

    switchStudentView('stuQuizResult');
    lucide.createIcons();
}

// ══════════════════════════════════════════════════════════
// CONFUSED SIGNAL
// ══════════════════════════════════════════════════════════
async function sendConfusedSignal() {
    if (!currentClassId) { showToast('Open a class first to send a signal.', 'error'); return; }
    const fab = document.getElementById('confusedFab');
    await sb.from('confusion_signals').insert({ student_id: currentProfile.id, class_id: currentClassId });
    fab.classList.add('sent');
    fab.innerHTML = '<i data-lucide="check-circle"></i><span>Signal Sent!</span>';
    lucide.createIcons();
    showToast('Confusion signal sent to your teacher!', 'success');
    setTimeout(() => { fab.classList.remove('sent'); fab.innerHTML = '<i data-lucide="alert-circle"></i><span>I\'m Confused</span>'; lucide.createIcons(); }, 3000);
}

// ══════════════════════════════════════════════════════════
// OCR (Gemini Vision + Supabase Storage)
// ══════════════════════════════════════════════════════════
async function handleOCRUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { showToast('Please upload an image file.', 'error'); return; }
    showToast('Running local browser-based OCR...', 'info');
    showLoading(true);
    try {
        const result = await Tesseract.recognize(file, 'eng');
        const text = result.data.text.trim() || 'No text detected.';

        showLoading(false);
        ['ocrResultCard', 'ocrResultCard2'].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = 'block'; });
        ['ocrTextOutput', 'ocrTextOutput2'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = text; });

        // 4. Persist to Supabase
        if (text && text !== 'No text detected.' && currentProfile) {
            const detectedTopics = extractTopicsFromText(text);
            await sb.from('ocr_notes').insert({ student_id: currentProfile.id, class_id: currentClassId || null, extracted_text: text, detected_topics: detectedTopics, image_name: file.name }).catch(() => { });
        }
        showToast('OCR complete & saved!', 'success');
    } catch (e) {
        showLoading(false);
        showToast('OCR failed: ' + e.message, 'error');
    } finally {
        if (event && event.target) {
            event.target.value = '';
        }
    }
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function extractTopicsFromText(text) {
    const keywords = ['algebra', 'geometry', 'calculus', 'physics', 'chemistry', 'biology', 'trigonometry', 'statistics', 'probability', 'equation', 'theorem', 'formula', 'derivative', 'integral', 'matrix', 'vector', 'polynomial', 'fraction', 'percentage', 'ratio'];
    const lower = text.toLowerCase();
    return keywords.filter(k => lower.includes(k));
}

// ══════════════════════════════════════════════════════════
// TEACHER VIEWS
// ══════════════════════════════════════════════════════════
=======
    document.getElementById('resultTime').textContent = `${min}:${String(sec).padStart(2,'0')}`;

    // Score ring
    const resultCircle = document.getElementById('resultCircle');
    const circumference = 2 * Math.PI * 52;
    resultCircle.style.stroke = pct >= 80 ? '#00C853' : pct >= 50 ? '#FFB300' : '#FF5252';
    setTimeout(() => { resultCircle.style.strokeDashoffset = circumference * (1 - accuracy); }, 100);

    // AI Feedback
    const weakTopics = [...new Set(results.filter(r => !r.isCorrect).map(r => r.topic))];
    const strongTopics = [...new Set(results.filter(r => r.isCorrect).map(r => r.topic))];
    document.getElementById('resultFeedback').innerHTML = `
        <h4><i data-lucide="sparkles"></i> AI Feedback</h4>
        <p>Confusion Score: <strong style="color:${getConfusionColor(confusionScore)}">${confusionScore.toFixed(2)}</strong> (${getConfusionLevel(confusionScore).label})</p>
        ${weakTopics.length ? `<p>⚠️ Focus on: <strong>${weakTopics.join(', ')}</strong>. Practice 2-3 more problems in these areas.</p>` : ''}
        ${strongTopics.length ? `<p>✅ Strong in: <strong>${strongTopics.join(', ')}</strong>. Great work!</p>` : ''}
        <p>💡 Tip: Review your mistakes below and try the quiz again for mastery.</p>
    `;

    // Breakdown
    document.getElementById('resultBreakdown').innerHTML = results.map((r, i) => `
        <div class="result-q-item">
            <div class="result-q-icon ${r.isCorrect ? 'correct' : 'wrong'}">
                <i data-lucide="${r.isCorrect ? 'check' : 'x'}"></i>
            </div>
            <div class="result-q-text">
                <strong>Q${i+1}. ${r.question}</strong>
                <span>Your answer: ${r.userAnswer} ${r.isCorrect ? '' : `• Correct: ${r.correctAnswer}`}</span>
            </div>
        </div>
    `).join('');

    switchStudentView('stuQuizResult');
    // Reset the result circle animation
    resultCircle.style.strokeDashoffset = circumference;
    setTimeout(() => { resultCircle.style.strokeDashoffset = circumference * (1 - accuracy); }, 200);
    lucide.createIcons();
}

// ═══════════════════════════════════════════════════════════
// OCR MOCK
// ═══════════════════════════════════════════════════════════
function handleOCRUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    showToast('Processing image with AI...', 'info');
    setTimeout(() => processOCR(file), 1500);
}

function loadSampleOCR() {
    showToast('Loading sample notebook page...', 'info');
    setTimeout(() => processOCR(null), 1200);
}

function processOCR(file) {
    // Render on both OCR panels
    ['ocrResultCard', 'ocrResultCard2'].forEach(cardId => {
        const card = document.getElementById(cardId);
        if (!card) return;
        card.style.display = 'block';
    });

    let highlightedText = OCR_SAMPLE.rawText;
    OCR_SAMPLE.errors.forEach(err => {
        highlightedText = highlightedText.replace(err.wrong, `<span class="ocr-highlight">${err.wrong}</span>`);
    });

    ['ocrTextOutput', 'ocrTextOutput2'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = highlightedText;
    });

    const errorHtml = OCR_SAMPLE.errors.map(err => `
        <div class="ocr-error-item">
            <strong>"${err.wrong}"</strong> → Suggested: <strong style="color:var(--success)">"${err.correct}"</strong>
        </div>
    `).join('');

    ['ocrErrorList', 'ocrErrorList2'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = errorHtml;
    });

    showToast(`Found ${OCR_SAMPLE.errors.length} potential errors!`, 'success');
}

// ═══════════════════════════════════════════════════════════
// CONFUSED SIGNAL
// ═══════════════════════════════════════════════════════════
function sendConfusedSignal() {
    const fab = document.getElementById('confusedFab');
    fab.classList.add('sent');
    fab.innerHTML = '<i data-lucide="check-circle"></i><span>Signal Sent!</span>';
    lucide.createIcons();
    confusedCount++;

    // Update teacher's live counter (simulated)
    const el = document.getElementById('liveConfusionCount');
    if (el) el.textContent = confusedCount;

    showToast('Confusion signal sent to your teacher!', 'success');

    setTimeout(() => {
        fab.classList.remove('sent');
        fab.innerHTML = '<i data-lucide="alert-circle"></i><span>I\'m Confused</span>';
        lucide.createIcons();
    }, 3000);
}

// ═══════════════════════════════════════════════════════════
// TEACHER VIEWS
// ═══════════════════════════════════════════════════════════
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
function switchTeacherView(viewId, navEl) {
    document.querySelectorAll('#teacherDashboard .view').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    if (navEl) {
        document.querySelectorAll('#teacherDashboard .nav-item:not(.logout)').forEach(n => n.classList.remove('active'));
        navEl.classList.add('active');
    }
<<<<<<< HEAD
    if (viewId === 'tchDoubts') renderTeacherDoubts();
    lucide.createIcons();
}

async function renderTeacherHome() {
    const { data: classes } = await sb.from('classes').select('id,name').eq('teacher_id', currentProfile.id);
    const classIds = classes?.map(c => c.id) || [];
    document.getElementById('tchTotalClasses').textContent = classes?.length || 0;

    let totalStudents = 0, totalQuizzes = 0, totalHigh = 0, totalPartial = 0, totalClear = 0, totalScores = 0;

    if (classIds.length) {
        const { data: enrollments } = await sb.from('class_enrollments').select('student_id').in('class_id', classIds);
        totalStudents = new Set(enrollments?.map(e => e.student_id) || []).size;

        const { data: quizzes } = await sb.from('quizzes').select('id').in('class_id', classIds);
        totalQuizzes = quizzes?.length || 0;

        if (quizzes?.length) {
            const qIds = quizzes.map(q => q.id);
            const { data: attempts } = await sb.from('quiz_attempts').select('confusion_score').in('quiz_id', qIds);
            attempts?.forEach(a => {
                totalScores++;
                if (a.confusion_score > 0.7) totalHigh++;
                else if (a.confusion_score > 0.4) totalPartial++;
                else totalClear++;
            });
        }
    }

    document.getElementById('tchTotalStudents').textContent = totalStudents;
    document.getElementById('tchTotalQuizzes').textContent = totalQuizzes;
    const confPct = totalScores > 0 ? Math.round((totalHigh / totalScores) * 100) : 0;
    document.getElementById('tchConfusedPct').textContent = confPct + '%';

    // Pie chart
    const pieEl = document.getElementById('tchPieChart');
    if (totalScores > 0) {
        const hDeg = (totalHigh / totalScores) * 360, pDeg = (totalPartial / totalScores) * 360;
        pieEl.style.background = `conic-gradient(#FF5252 0deg ${hDeg}deg,#FFB300 ${hDeg}deg ${hDeg + pDeg}deg,#00C853 ${hDeg + pDeg}deg 360deg)`;
        pieEl.innerHTML = `<div class="pie-center-label"><strong>${totalStudents}</strong><span>Students</span></div>`;
        document.getElementById('tchPieLegend').innerHTML = `
            <div class="pie-legend-item"><span class="pie-legend-dot" style="background:#FF5252"></span> High (${(totalHigh / totalScores * 100).toFixed(0)}%)</div>
            <div class="pie-legend-item"><span class="pie-legend-dot" style="background:#FFB300"></span> Partial (${(totalPartial / totalScores * 100).toFixed(0)}%)</div>
            <div class="pie-legend-item"><span class="pie-legend-dot" style="background:#00C853"></span> Clear (${(totalClear / totalScores * 100).toFixed(0)}%)</div>`;
    } else {
        pieEl.style.background = 'var(--glass-bg)';
        pieEl.innerHTML = '<div class="pie-center-label"><strong>0</strong><span>Data</span></div>';
        document.getElementById('tchPieLegend').innerHTML = '<p style="color:var(--text-secondary);font-size:0.85rem">No quiz data yet</p>';
    }

    // Recent confusion signals
    if (classIds.length) {
        const { data: signals } = await sb.from('confusion_signals').select('*, profiles(name), classes(name)').in('class_id', classIds).order('created_at', { ascending: false }).limit(10);
        document.getElementById('interventionList').innerHTML = signals?.length ? signals.map(s => `
            <div class="intervention-item"><span class="intervention-badge">Signal</span>
            <div class="intervention-info"><h5>${s.profiles?.name || 'Student'}</h5><p>in ${s.classes?.name || 'Class'} • ${timeAgo(s.created_at)}</p></div></div>`).join('')
            : '<p style="color:var(--text-secondary);padding:12px">No confusion signals yet. 🎉</p>';
    }

    // Activity feed
    if (classIds.length) {
        const { data: recentAttempts } = await sb.from('quiz_attempts').select('*, profiles(name), quizzes(title)').in('quiz_id', (await sb.from('quizzes').select('id').in('class_id', classIds)).data?.map(q => q.id) || []).order('completed_at', { ascending: false }).limit(8);
        document.getElementById('activityFeed').innerHTML = recentAttempts?.length ? recentAttempts.map(a => {
            const pct = Math.round(a.score / a.total * 100);
            const color = pct >= 80 ? '#00C853' : pct >= 50 ? '#FFB300' : '#FF5252';
            return `<div class="activity-item"><span class="activity-dot" style="background:${color}"></span><p>${a.profiles?.name || 'Student'} scored ${pct}% on ${a.quizzes?.title || 'Quiz'}</p><time>${timeAgo(a.completed_at)}</time></div>`;
        }).join('') : '<p style="color:var(--text-secondary);padding:12px">No activity yet.</p>';
    }

    renderTeacherClassList(classes);
    lucide.createIcons();
}

async function renderTeacherClassList(classes) {
    if (!classes) { const { data } = await sb.from('classes').select('*').eq('teacher_id', currentProfile.id); classes = data; }
    const container = document.getElementById('tchClassList');
    if (!classes?.length) { container.innerHTML = '<div class="empty-state glass-card"><i data-lucide="school"></i><p>No classes yet. Click <strong>Create Class</strong> to get started!</p></div>'; lucide.createIcons(); return; }
    container.innerHTML = classes.map(cls => `
        <div class="class-card glass-card" onclick="openTeacherClass('${cls.id}')" style="border-left-color:${cls.color || '#6C63FF'}">
            <div class="class-card-header"><h4>${cls.name}</h4><span class="join-code-badge">${cls.join_code || ''}</span></div>
            <p class="class-card-teacher">${cls.subject || ''}</p>
        </div>`).join('');
    lucide.createIcons();
}

// Create Class
async function createClass() {
    const name = document.getElementById('classNameInput').value.trim();
    const subject = document.getElementById('classSubjectInput').value.trim();
    const topicsStr = document.getElementById('classTopicsInput').value.trim();
    if (!name || !subject) return showError('createClassError', '⚠ Name and subject are required.');
    const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    showLoading(true);
    const { data: cls, error } = await sb.from('classes').insert({ name, subject, teacher_id: currentProfile.id, join_code: joinCode, color: selectedColor }).select().single();
    if (error) { showLoading(false); return showError('createClassError', '⚠ ' + error.message); }
    if (topicsStr) {
        const topicNames = topicsStr.split(',').map(t => t.trim()).filter(Boolean);
        const topicRows = topicNames.map((t, i) => ({ class_id: cls.id, name: t, sort_order: i }));
        await sb.from('topics').insert(topicRows);
    }
    showLoading(false);
    closeModal('createClassModal');
    showToast(`Class "${name}" created! Join code: ${joinCode}`, 'success');
    document.getElementById('classNameInput').value = '';
    document.getElementById('classSubjectInput').value = '';
    document.getElementById('classTopicsInput').value = '';
    renderTeacherHome();
}

async function openTeacherClass(classId) {
    currentClassId = classId;
    showLoading(true);
    const { data: cls } = await sb.from('classes').select('*').eq('id', classId).single();
    const { data: topics } = await sb.from('topics').select('*').eq('class_id', classId).order('sort_order');
    const { data: enrollments } = await sb.from('class_enrollments').select('student_id, profiles(id,name)').eq('class_id', classId);
    currentClassData = { ...cls, topics: topics || [], students: enrollments?.map(e => e.profiles) || [] };

    document.getElementById('tchClassTitle').textContent = cls.name;
    document.getElementById('tchClassInfo').textContent = `${currentClassData.students.length} Students • ${topics?.length || 0} Topics`;
    document.getElementById('tchJoinCode').textContent = `Code: ${cls.join_code}`;

    await renderTeacherHeatmap();
    renderStudentBreakdown();
    renderAISummary();
    switchTeacherView('tchClassDetail');
    showLoading(false);
}

async function renderTeacherHeatmap() {
    const { students, topics } = currentClassData;
    if (!students.length || !topics.length) {
        document.getElementById('tchHeatmapMatrix').innerHTML = '<p style="padding:20px;color:var(--text-secondary)">Need students and quiz data to show heatmap.</p>';
        return;
    }

    const { data: quizzes } = await sb.from('quizzes').select('id').eq('class_id', currentClassId);
    const qIds = quizzes?.map(q => q.id) || [];
    let allAnswers = [];
    if (qIds.length) {
        const { data: attempts } = await sb.from('quiz_attempts').select('id,student_id').in('quiz_id', qIds);
        if (attempts?.length) {
            const { data: answers } = await sb.from('quiz_answers').select('*, quiz_questions(topic), quiz_attempts!inner(student_id)').in('attempt_id', attempts.map(a => a.id));
            allAnswers = answers || [];
        }
    }

    // Build student × topic confusion
    const matrix = {};
    students.forEach(s => { matrix[s.id] = {}; topics.forEach(t => { matrix[s.id][t.name] = { correct: 0, total: 0 }; }); });
    allAnswers.forEach(a => {
        const sid = a.quiz_attempts?.student_id;
        const topic = a.quiz_questions?.topic;
        if (sid && topic && matrix[sid] && matrix[sid][topic]) {
            matrix[sid][topic].total++;
            if (a.is_correct) matrix[sid][topic].correct++;
        }
    });

    let html = '<thead><tr><th>Student</th>';
    topics.forEach(t => { html += `<th>${t.name}</th>`; });
    html += '<th>Avg</th></tr></thead><tbody>';
    students.forEach(s => {
        html += `<tr><td class="student-name">${s.name}</td>`;
        let sum = 0, cnt = 0;
        topics.forEach(t => {
            const d = matrix[s.id][t.name];
            if (d.total > 0) {
                const score = 1 - (d.correct / d.total);
                const c = confusionColor(score);
                html += `<td style="background:${c}25;color:${c}">${score.toFixed(2)}</td>`;
                sum += score; cnt++;
            } else html += `<td style="background:var(--glass-bg);color:var(--text-secondary)">—</td>`;
        });
        const avg = cnt > 0 ? sum / cnt : 0;
        const ac = confusionColor(avg);
        html += `<td style="background:${ac}30;color:${ac};font-weight:800">${cnt > 0 ? avg.toFixed(2) : '—'}</td></tr>`;
    });
    html += '</tbody>';
    document.getElementById('tchHeatmapMatrix').innerHTML = html;
}

function renderStudentBreakdown() {
    const { students, topics } = currentClassData;
    document.getElementById('tchStudentBreakdown').innerHTML = students.length ? students.map(s => `
        <div class="student-row"><div class="student-row-avatar">${s.name.charAt(0)}</div>
        <div class="student-row-info"><h5>${s.name}</h5></div></div>`).join('')
        : '<p style="color:var(--text-secondary);padding:12px">No students enrolled yet.</p>';
}

async function renderAISummary() {
    const insightEl = document.getElementById('aiInsightList');
    const actionsEl = document.getElementById('aiActions');
    insightEl.innerHTML = '<p style="color:var(--text-secondary)">Analyzing class data...</p>';
    actionsEl.innerHTML = '';

    const { students, topics } = currentClassData;
    if (!students.length || !topics.length) {
        insightEl.innerHTML = '<p style="color:var(--text-secondary)">Need students and quiz data to generate AI insights.</p>';
        return;
    }

    // Gather data for AI
    const { data: quizzes } = await sb.from('quizzes').select('id,title').eq('class_id', currentClassId);
    const qIds = quizzes?.map(q => q.id) || [];
    let summaryData = { totalStudents: students.length, topics: topics.map(t => t.name), quizCount: qIds.length, topicStats: {} };

    if (qIds.length) {
        const { data: attempts } = await sb.from('quiz_attempts').select('id,student_id,score,total,confusion_score').in('quiz_id', qIds);
        const { data: allAnswers } = await sb.from('quiz_answers').select('is_correct, quiz_questions(topic)').in('attempt_id', attempts?.map(a => a.id) || []);

        topics.forEach(t => { summaryData.topicStats[t.name] = { correct: 0, total: 0 }; });
        allAnswers?.forEach(a => {
            const topic = a.quiz_questions?.topic;
            if (topic && summaryData.topicStats[topic]) {
                summaryData.topicStats[topic].total++;
                if (a.is_correct) summaryData.topicStats[topic].correct++;
            }
        });

        const avgConf = attempts?.length ? (attempts.reduce((a, b) => a + b.confusion_score, 0) / attempts.length) : 0;
        summaryData.avgConfusion = avgConf.toFixed(2);
        summaryData.avgScore = attempts?.length ? Math.round(attempts.reduce((a, b) => a + (b.score / b.total * 100), 0) / attempts.length) : 0;
    }

    // Build topic breakdown
    const topicBreakdown = Object.entries(summaryData.topicStats).map(([t, s]) => {
        const pct = s.total > 0 ? Math.round((1 - s.correct / s.total) * 100) : 0;
        return `${t}: ${pct}% confusion (${s.total} answers)`;
    }).join(', ');

    // Try Gemini API
    try {
        const prompt = `You are an AI teaching assistant analyzing class performance data. Provide 3-4 concise insights and 2-3 action items. Data: ${summaryData.totalStudents} students, ${summaryData.quizCount} quizzes, avg score ${summaryData.avgScore}%, avg confusion ${summaryData.avgConfusion}. Topic breakdown: ${topicBreakdown}. Respond in JSON: {"insights":[{"emoji":"...","title":"...","detail":"..."}],"actions":[{"icon":"...","text":"..."}]}`;

        const resp = await fetch('http://localhost:3000/api/ai', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: [{ role: 'user', content: prompt }], jsonMode: true })
        });
        const jsonResp = await resp.json();
        const raw = jsonResp.choices[0].message.content;
        const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);

        insightEl.innerHTML = parsed.insights.map(i => `
            <div class="ai-insight-item"><span class="insight-emoji">${i.emoji}</span>
            <div class="insight-content"><strong>${i.title}</strong><p>${i.detail}</p></div></div>`).join('');

        actionsEl.innerHTML = '<h5 style="font-weight:700;font-size:0.85rem;margin-bottom:6px;width:100%">Suggested Actions:</h5>' +
            parsed.actions.map(a => `<div class="ai-action-chip"><i data-lucide="${a.icon || 'lightbulb'}"></i> ${a.text}</div>`).join('');
        lucide.createIcons();
    } catch (e) {
        // Fallback mock insights
        const weakTopics = Object.entries(summaryData.topicStats).filter(([, s]) => s.total > 0 && (s.correct / s.total) < 0.5).map(([t]) => t);
        const strongTopics = Object.entries(summaryData.topicStats).filter(([, s]) => s.total > 0 && (s.correct / s.total) >= 0.7).map(([t]) => t);

        insightEl.innerHTML = `
            <div class="ai-insight-item"><span class="insight-emoji">📊</span><div class="insight-content"><strong>Class Performance</strong><p>Average score: ${summaryData.avgScore}% across ${summaryData.quizCount} quizzes</p></div></div>
            ${weakTopics.length ? `<div class="ai-insight-item"><span class="insight-emoji">⚠️</span><div class="insight-content"><strong>${Math.round(weakTopics.length / topics.length * 100)}% students struggling</strong><p>Weak topics: ${weakTopics.join(', ')}</p></div></div>` : ''}
            ${strongTopics.length ? `<div class="ai-insight-item"><span class="insight-emoji">✅</span><div class="insight-content"><strong>Strong areas</strong><p>${strongTopics.join(', ')} well understood</p></div></div>` : ''}
            <div class="ai-insight-item"><span class="insight-emoji">💡</span><div class="insight-content"><strong>Recommendation</strong><p>${weakTopics.length ? 'Revise weak topics before starting new material.' : 'Students are progressing well. Consider introducing new topics.'}</p></div></div>`;

        actionsEl.innerHTML = `
            <h5 style="font-weight:700;font-size:0.85rem;margin-bottom:6px;width:100%">Suggested Actions:</h5>
            ${weakTopics.length ? '<div class="ai-action-chip"><i data-lucide="rotate-ccw"></i> Revise weak topics</div><div class="ai-action-chip"><i data-lucide="pause"></i> Hold new topics</div>' : ''}
            <div class="ai-action-chip"><i data-lucide="users"></i> Focus on weak students</div>`;
        lucide.createIcons();
    }
}

// Create Quiz
let quizQuestionCount = 0;
function openCreateQuizModal() { quizQuestionCount = 0; document.getElementById('quizQuestionsBuilder').innerHTML = ''; addQuestionField(); openModal('createQuizModal'); }
function addQuestionField() {
    quizQuestionCount++;
    const topicOptions = currentClassData?.topics?.map(t => `<option value="${t.name}">${t.name}</option>`).join('') || '';
    const div = document.createElement('div');
    div.className = 'question-block';
    div.innerHTML = `<div class="q-header"><strong>Q${quizQuestionCount}</strong><button class="q-remove" onclick="this.closest('.question-block').remove()">Remove</button></div>
        <input type="text" placeholder="Question text" class="qq-text">
        <div class="options-row"><input type="text" placeholder="Option A" class="qq-opt"><input type="text" placeholder="Option B" class="qq-opt"><input type="text" placeholder="Option C" class="qq-opt"><input type="text" placeholder="Option D" class="qq-opt"></div>
        <select class="qq-correct"><option value="0">Correct: A</option><option value="1">Correct: B</option><option value="2">Correct: C</option><option value="3">Correct: D</option></select>
        <select class="qq-topic"><option value="">Topic (optional)</option>${topicOptions}</select>`;
    document.getElementById('quizQuestionsBuilder').appendChild(div);
}

async function createQuiz() {
    const title = document.getElementById('quizTitleInput').value.trim();
    const timeLimit = parseInt(document.getElementById('quizTimeLimitInput').value) || 300;
    if (!title) return showError('createQuizError', '⚠ Quiz title required.');
    const blocks = document.querySelectorAll('#quizQuestionsBuilder .question-block');
    if (!blocks.length) return showError('createQuizError', '⚠ Add at least one question.');
    const questions = [];
    for (const b of blocks) {
        const text = b.querySelector('.qq-text').value.trim();
        const opts = [...b.querySelectorAll('.qq-opt')].map(o => o.value.trim());
        const correct = parseInt(b.querySelector('.qq-correct').value);
        const topic = b.querySelector('.qq-topic').value;
        if (!text || opts.some(o => !o)) return showError('createQuizError', '⚠ Fill all question fields.');
        questions.push({ text, options: opts, correct, topic });
    }
    showLoading(true);
    const { data: quiz, error } = await sb.from('quizzes').insert({ class_id: currentClassId, title, time_limit: timeLimit }).select().single();
    if (error) { showLoading(false); return showError('createQuizError', '⚠ ' + error.message); }
    const qRows = questions.map((q, i) => ({ quiz_id: quiz.id, question_text: q.text, options: JSON.stringify(q.options), correct_index: q.correct, topic: q.topic || null, sort_order: i }));
    await sb.from('quiz_questions').insert(qRows);
    showLoading(false);
    closeModal('createQuizModal');
    showToast(`Quiz "${title}" created with ${questions.length} questions!`, 'success');
    document.getElementById('quizTitleInput').value = '';
    openTeacherClass(currentClassId);
}

// ══════════════════════════════════════════════════════════
// AI QUIZ GENERATION (Gemini)
// ══════════════════════════════════════════════════════════
async function generateAIQuiz() {
    const topic = document.getElementById('aiQuizTopicInput').value.trim();
    const count = parseInt(document.getElementById('aiQuizCountInput').value) || 5;
    if (!topic) { showToast('Enter a topic for AI generation.', 'error'); return; }

    const statusEl = document.getElementById('aiGenStatus');
    statusEl.classList.add('active');

    try {
        const prompt = `Generate ${count} multiple-choice quiz questions about "${topic}". Each question must have exactly 4 options. Return ONLY valid JSON array: [{"question":"...","options":["A","B","C","D"],"correct_index":0,"topic":"${topic}"}]. No explanations, just the JSON array.`;

        const resp = await fetch('http://localhost:3000/api/ai', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: [{ role: 'user', content: prompt }], jsonMode: true })
        });
        const jsonResp = await resp.json();
        const raw = jsonResp.choices[0].message.content;
        const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const questions = JSON.parse(cleaned);

        // Clear existing and populate
        document.getElementById('quizQuestionsBuilder').innerHTML = '';
        quizQuestionCount = 0;

        questions.forEach(q => {
            quizQuestionCount++;
            const topicOptions = currentClassData?.topics?.map(t => `<option value="${t.name}" ${t.name === q.topic ? 'selected' : ''}>${t.name}</option>`).join('') || '';
            const div = document.createElement('div');
            div.className = 'question-block';
            div.innerHTML = `<div class="q-header"><strong>Q${quizQuestionCount}</strong><button class="q-remove" onclick="this.closest('.question-block').remove()">Remove</button></div>
                <input type="text" placeholder="Question text" class="qq-text" value="${q.question.replace(/"/g, '&quot;')}">
                <div class="options-row">${q.options.map((o, i) => `<input type="text" placeholder="Option ${String.fromCharCode(65 + i)}" class="qq-opt" value="${o.replace(/"/g, '&quot;')}">`).join('')}</div>
                <select class="qq-correct">${[0, 1, 2, 3].map(i => `<option value="${i}" ${i === q.correct_index ? 'selected' : ''}>Correct: ${String.fromCharCode(65 + i)}</option>`).join('')}</select>
                <select class="qq-topic"><option value="">Topic (optional)</option>${topicOptions}</select>`;
            document.getElementById('quizQuestionsBuilder').appendChild(div);
        });

        statusEl.classList.remove('active');
        showToast(`${questions.length} questions generated by AI!`, 'success');
    } catch (e) {
        statusEl.classList.remove('active');
        showToast('AI generation failed: ' + e.message, 'error');
    }
}

// ══════════════════════════════════════════════════════════
// TEACHER DOUBTS
// ══════════════════════════════════════════════════════════
async function renderTeacherDoubts() {
    const container = document.getElementById('tchDoubtsList');
    if (!container) return;
    container.innerHTML = '<p style="color:var(--text-secondary);padding:12px">Loading doubts...</p>';

    const { data: classes } = await sb.from('classes').select('id,name').eq('teacher_id', currentProfile.id);
    const cIds = classes?.map(c => c.id) || [];
    if (!cIds.length) { container.innerHTML = '<p style="color:var(--text-secondary);padding:20px">Create a class first to see student doubts.</p>'; return; }

    const { data: doubts } = await sb.from('doubts').select('*, profiles(name), classes(name)').in('class_id', cIds).order('created_at', { ascending: false });
    if (!doubts?.length) {
        container.innerHTML = '<div class="glass-card" style="padding:32px;text-align:center"><i data-lucide="message-circle" style="width:48px;height:48px;margin-bottom:12px;opacity:0.3"></i><p style="color:var(--text-secondary)">No doubts submitted by students yet. \ud83c\udf1f</p></div>';
        lucide.createIcons();
        return;
    }

    container.innerHTML = doubts.map(d => `
        <div class="teacher-doubt-item glass-card ${d.status === 'answered' ? 'answered' : ''}" id="doubt-${d.id}">
            <div class="teacher-doubt-header">
                <h5>${d.profiles?.name || 'Student'}</h5>
                <span class="answer-badge ${d.status === 'answered' ? 'badge-answered' : 'badge-pending'}">${d.status === 'answered' ? 'Answered' : 'Pending'}</span>
            </div>
            <div class="teacher-doubt-meta">${d.classes?.name || 'Class'} ${d.topic ? '\u2022 ' + d.topic : ''} \u2022 ${timeAgo(d.created_at)}</div>
            <div class="teacher-doubt-question">${d.question}</div>
            ${d.status === 'answered'
            ? `<div class="doubt-answer-text">\ud83d\udcac ${d.answer}</div>`
            : `<textarea class="teacher-answer-input" id="answerInput-${d.id}" placeholder="Type your answer..."></textarea>
                   <button class="btn-primary btn-sm" onclick="answerDoubt('${d.id}')"><i data-lucide="send"></i> Submit Answer</button>`
        }
        </div>`).join('');
    lucide.createIcons();
}

async function answerDoubt(doubtId) {
    const input = document.getElementById(`answerInput-${doubtId}`);
    const answer = input?.value?.trim();
    if (!answer) { showToast('Please type an answer.', 'error'); return; }
    showLoading(true);
    const { error } = await sb.from('doubts').update({ answer, answered_by: currentProfile.id, status: 'answered', answered_at: new Date().toISOString() }).eq('id', doubtId);
    showLoading(false);
    if (error) { showToast('Error: ' + error.message, 'error'); return; }
    showToast('Answer submitted!', 'success');
    renderTeacherDoubts();
}

// ══════════════════════════════════════════════════════════
// REALTIME
// ══════════════════════════════════════════════════════════
function setupRealtimeSignals() {
    if (realtimeChannel) sb.removeChannel(realtimeChannel);
    realtimeChannel = sb.channel('confusion-signals').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'confusion_signals' }, (payload) => {
        const el = document.getElementById('liveConfusionCount');
        if (el) el.textContent = parseInt(el.textContent || '0') + 1;
        showToast('New confusion signal received!', 'info');
    }).subscribe();
}

// ══════════════════════════════════════════════════════════
// REPORTS
// ══════════════════════════════════════════════════════════
async function generateReport(type) {
    const preview = document.getElementById('reportPreview');
    preview.style.display = 'block';
    const body = document.getElementById('reportPreviewBody');
    showLoading(true);

    const { data: classes } = await sb.from('classes').select('id,name').eq('teacher_id', currentProfile.id);
    const cIds = classes?.map(c => c.id) || [];

    if (type === 'confusion' && cIds.length) {
        document.getElementById('reportPreviewTitle').textContent = '📊 Confusion Report';
        const { data: signals } = await sb.from('confusion_signals').select('*, profiles(name), classes(name)').in('class_id', cIds).order('created_at', { ascending: false }).limit(20);
        body.innerHTML = `<p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
            <table><thead><tr><th>Student</th><th>Class</th><th>Time</th></tr></thead><tbody>
            ${(signals || []).map(s => `<tr><td>${s.profiles?.name || '—'}</td><td>${s.classes?.name || '—'}</td><td>${timeAgo(s.created_at)}</td></tr>`).join('')}
            </tbody></table>${!signals?.length ? '<p>No confusion signals recorded yet.</p>' : ''}`;
    } else if (type === 'progress' && cIds.length) {
        document.getElementById('reportPreviewTitle').textContent = '📈 Progress Report';
        const { data: attempts } = await sb.from('quiz_attempts').select('*, profiles(name), quizzes(title,class_id)').in('quiz_id', (await sb.from('quizzes').select('id').in('class_id', cIds)).data?.map(q => q.id) || []).order('completed_at', { ascending: false }).limit(30);
        body.innerHTML = `<p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
            <table><thead><tr><th>Student</th><th>Quiz</th><th>Score</th><th>Confusion</th><th>Time</th></tr></thead><tbody>
            ${(attempts || []).map(a => `<tr><td>${a.profiles?.name || '—'}</td><td>${a.quizzes?.title || '—'}</td><td>${Math.round(a.score / a.total * 100)}%</td><td style="color:${confusionColor(a.confusion_score)}">${a.confusion_score.toFixed(2)}</td><td>${timeAgo(a.completed_at)}</td></tr>`).join('')}
            </tbody></table>${!attempts?.length ? '<p>No quiz attempts yet.</p>' : ''}`;
    } else {
        document.getElementById('reportPreviewTitle').textContent = '📝 Quiz Analytics';
        body.innerHTML = `<p><strong>Generated:</strong> ${new Date().toLocaleString()}</p><p>Create classes and quizzes to see analytics here.</p>`;
    }
    showLoading(false);
    showToast('Report generated!', 'success');
    preview.scrollIntoView({ behavior: 'smooth' });
}

// ══════════════════════════════════════════════════════════
// THEME
// ══════════════════════════════════════════════════════════
document.getElementById('themeToggle').addEventListener('click', () => {
    const body = document.body, icon = document.getElementById('themeIcon');
=======
    lucide.createIcons();
}

function renderTeacherHome() {
    // Calculate aggregate stats
    let totalHigh = 0, totalPartial = 0, totalClear = 0, totalScores = 0;
    const criticalTopics = {};

    STUDENTS.forEach(stu => {
        const data = CONFUSION_DATA[stu.id];
        Object.entries(data).forEach(([topic, score]) => {
            totalScores++;
            if (score > 0.7) { totalHigh++; criticalTopics[topic] = (criticalTopics[topic]||0) + 1; }
            else if (score > 0.4) totalPartial++;
            else totalClear++;
        });
    });

    const confusedPct = Math.round((totalHigh / totalScores) * 100);
    document.getElementById('tchConfusedPct').textContent = confusedPct + '%';
    document.getElementById('tchTotalStudents').textContent = STUDENTS.length;

    // Pie Chart
    const pieEl = document.getElementById('tchPieChart');
    const highPct = (totalHigh / totalScores * 100).toFixed(1);
    const partialPct = (totalPartial / totalScores * 100).toFixed(1);
    const clearPct = (totalClear / totalScores * 100).toFixed(1);
    const highDeg = (totalHigh / totalScores) * 360;
    const partialDeg = (totalPartial / totalScores) * 360;

    pieEl.style.background = `conic-gradient(
        #FF5252 0deg ${highDeg}deg,
        #FFB300 ${highDeg}deg ${highDeg + partialDeg}deg,
        #00C853 ${highDeg + partialDeg}deg 360deg
    )`;
    pieEl.innerHTML = `<div class="pie-center-label"><strong>${STUDENTS.length}</strong><span>Students</span></div>`;

    document.getElementById('tchPieLegend').innerHTML = `
        <div class="pie-legend-item"><span class="pie-legend-dot" style="background:#FF5252"></span> High Confusion (${highPct}%)</div>
        <div class="pie-legend-item"><span class="pie-legend-dot" style="background:#FFB300"></span> Partial (${partialPct}%)</div>
        <div class="pie-legend-item"><span class="pie-legend-dot" style="background:#00C853"></span> Understood (${clearPct}%)</div>
    `;

    // Intervention Panel
    const sortedCritical = Object.entries(criticalTopics).sort((a,b) => b[1]-a[1]);
    document.getElementById('interventionList').innerHTML = sortedCritical.map(([topic, count]) => `
        <div class="intervention-item">
            <span class="intervention-badge">Critical</span>
            <div class="intervention-info">
                <h5>${topic}</h5>
                <p>${count} student${count>1?'s':''} highly confused</p>
            </div>
        </div>
    `).join('') || '<p style="color:var(--text-secondary);padding:12px">No critical topics detected. 🎉</p>';

    // Activity Feed
    const activities = [
        { text: 'Rahul Verma flagged confusion in Fractions', color: '#FF5252', time: '2 min ago' },
        { text: 'Priya Singh completed Mathematics Quiz — 90%', color: '#00C853', time: '15 min ago' },
        { text: 'Amit Kumar scored low in Algebra (35%)', color: '#FFB300', time: '32 min ago' },
        { text: 'Vikram Reddy flagged confusion in Arithmetic', color: '#FF5252', time: '1 hr ago' },
        { text: 'Sneha Patel completed Science Quiz — 72%', color: '#00C853', time: '2 hrs ago' },
        { text: '3 students need intervention in Chemistry', color: '#FF5252', time: '3 hrs ago' },
    ];
    document.getElementById('activityFeed').innerHTML = activities.map(a => `
        <div class="activity-item">
            <span class="activity-dot" style="background:${a.color}"></span>
            <p>${a.text}</p>
            <time>${a.time}</time>
        </div>
    `).join('');

    // Render class list for teacher
    renderTeacherClassList();
    lucide.createIcons();

    // Simulate live confusion signals
    simulateLiveSignals();
}

function renderTeacherClassList() {
    const container = document.getElementById('tchClassList');
    container.innerHTML = CLASSES.map(cls => {
        // Calculate class-level confusion
        let totalScore = 0, count = 0;
        STUDENTS.forEach(stu => {
            cls.topics.forEach(t => {
                if (CONFUSION_DATA[stu.id][t] !== undefined) {
                    totalScore += CONFUSION_DATA[stu.id][t];
                    count++;
                }
            });
        });
        const avgConfusion = count > 0 ? (totalScore / count) : 0;
        const lvl = getConfusionLevel(avgConfusion);

        return `<div class="class-card glass-card" onclick="openTeacherClass('${cls.id}')" style="border-left-color:${cls.color}">
            <div class="class-card-header">
                <h4>${cls.name}</h4>
                <span class="class-subject-badge" style="background:${lvl.color}20;color:${lvl.color}">${lvl.label}</span>
            </div>
            <p class="class-card-teacher">${STUDENTS.length} Students • ${cls.topics.length} Topics</p>
            <div class="class-progress">
                <div class="class-progress-label"><span>Avg Confusion</span><span style="color:${lvl.color}">${avgConfusion.toFixed(2)}</span></div>
                <div class="progress-bar"><div class="progress-fill" style="width:${avgConfusion*100}%;background:linear-gradient(90deg,${lvl.color},${lvl.color}88)"></div></div>
            </div>
        </div>`;
    }).join('');
    lucide.createIcons();
}

function openTeacherClass(classId) {
    currentClassId = classId;
    const cls = CLASSES.find(c => c.id === classId);
    document.getElementById('tchClassTitle').textContent = cls.name;
    document.getElementById('tchClassInfo').textContent = `${STUDENTS.length} Students • ${cls.topics.length} Topics`;

    renderTeacherHeatmap(cls);
    renderStudentBreakdown(cls);
    switchTeacherView('tchClassDetail');
}

function renderTeacherHeatmap(cls) {
    const table = document.getElementById('tchHeatmapMatrix');
    let html = '<thead><tr><th>Student</th>';
    cls.topics.forEach(t => { html += `<th>${t}</th>`; });
    html += '<th>Avg</th></tr></thead><tbody>';

    STUDENTS.forEach(stu => {
        html += `<tr><td class="student-name">${stu.name}</td>`;
        let sum = 0, cnt = 0;
        cls.topics.forEach(t => {
            const score = CONFUSION_DATA[stu.id][t];
            if (score !== undefined) {
                const color = getConfusionColor(score);
                html += `<td style="background:${color}25;color:${color}">${score.toFixed(2)}</td>`;
                sum += score; cnt++;
            } else {
                html += `<td style="background:var(--glass-bg);color:var(--text-secondary)">—</td>`;
            }
        });
        const avg = cnt > 0 ? sum / cnt : 0;
        const avgColor = getConfusionColor(avg);
        html += `<td style="background:${avgColor}30;color:${avgColor};font-weight:800">${avg.toFixed(2)}</td>`;
        html += '</tr>';
    });

    html += '</tbody>';
    table.innerHTML = html;
}

function renderStudentBreakdown(cls) {
    const container = document.getElementById('tchStudentBreakdown');
    container.innerHTML = STUDENTS.map(stu => {
        let sum = 0, cnt = 0;
        const weakTopics = [];
        cls.topics.forEach(t => {
            const score = CONFUSION_DATA[stu.id][t];
            if (score !== undefined) { sum += score; cnt++; if (score > 0.6) weakTopics.push(t); }
        });
        const avg = cnt > 0 ? sum / cnt : 0;
        const lvl = getConfusionLevel(avg);

        return `<div class="student-row">
            <div class="student-row-avatar">${stu.name.charAt(0)}</div>
            <div class="student-row-info">
                <h5>${stu.name}</h5>
                <p>${weakTopics.length ? 'Weak in: ' + weakTopics.join(', ') : 'No weak topics'}</p>
            </div>
            <div class="student-row-score" style="color:${lvl.color}">${avg.toFixed(2)}</div>
        </div>`;
    }).join('');
}

function simulateLiveSignals() {
    let count = parseInt(document.getElementById('liveConfusionCount').textContent) || 0;
    setInterval(() => {
        if (Math.random() > 0.7) {
            count++;
            document.getElementById('liveConfusionCount').textContent = count;
        }
    }, 8000);
}

// ═══════════════════════════════════════════════════════════
// REPORTS (Mock)
// ═══════════════════════════════════════════════════════════
function generateReport(type) {
    const preview = document.getElementById('reportPreview');
    preview.style.display = 'block';
    const body = document.getElementById('reportPreviewBody');

    if (type === 'confusion') {
        document.getElementById('reportPreviewTitle').textContent = '📊 Confusion Report';
        let tableHtml = '<table><thead><tr><th>Student</th><th>Weakest Topic</th><th>Confusion Score</th><th>Level</th></tr></thead><tbody>';
        STUDENTS.forEach(stu => {
            const entries = Object.entries(CONFUSION_DATA[stu.id]);
            const worst = entries.sort((a,b) => b[1]-a[1])[0];
            const lvl = getConfusionLevel(worst[1]);
            tableHtml += `<tr><td>${stu.name}</td><td>${worst[0]}</td><td style="color:${lvl.color};font-weight:700">${worst[1].toFixed(2)}</td><td style="color:${lvl.color}">${lvl.label}</td></tr>`;
        });
        tableHtml += '</tbody></table>';
        body.innerHTML = `<p><strong>Generated:</strong> ${new Date().toLocaleString()}</p><p>This report shows the weakest topic for each student based on AI confusion detection.</p>${tableHtml}<p style="margin-top:16px;color:var(--text-secondary)"><em>To export as PDF, use Ctrl+P → Save as PDF</em></p>`;
    } else if (type === 'progress') {
        document.getElementById('reportPreviewTitle').textContent = '📈 Progress Report';
        body.innerHTML = `<p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
            <p>Week-over-week improvement summary:</p>
            <table><thead><tr><th>Class</th><th>Last Week</th><th>This Week</th><th>Change</th></tr></thead>
            <tbody>
                <tr><td>Mathematics</td><td>0.55</td><td>0.42</td><td style="color:#00C853">↓ 0.13 ✓</td></tr>
                <tr><td>Science</td><td>0.48</td><td>0.40</td><td style="color:#00C853">↓ 0.08 ✓</td></tr>
                <tr><td>English</td><td>0.30</td><td>0.28</td><td style="color:#00C853">↓ 0.02 ✓</td></tr>
            </tbody></table>
            <p style="margin-top:16px;color:var(--text-secondary)"><em>Lower confusion scores indicate improvement. ✓</em></p>`;
    } else {
        document.getElementById('reportPreviewTitle').textContent = '📝 Quiz Analytics';
        body.innerHTML = `<p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
            <p>Quiz difficulty and performance analysis:</p>
            <table><thead><tr><th>Quiz</th><th>Avg Score</th><th>Hardest Q</th><th>Avg Time/Q</th></tr></thead>
            <tbody>
                <tr><td>Math Mid-Term</td><td>68%</td><td>Q3 (Geometry)</td><td>52s</td></tr>
                <tr><td>Science Weekly</td><td>74%</td><td>Q4 (Physics)</td><td>38s</td></tr>
                <tr><td>English Grammar</td><td>82%</td><td>Q5 (Literature)</td><td>28s</td></tr>
            </tbody></table>`;
    }

    showToast('Report generated successfully!', 'success');
    preview.scrollIntoView({ behavior: 'smooth' });
}

// ═══════════════════════════════════════════════════════════
// THEME
// ═══════════════════════════════════════════════════════════
document.getElementById('themeToggle').addEventListener('click', () => {
    const body = document.body;
    const icon = document.getElementById('themeIcon');
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
    const isDark = body.classList.contains('dark-mode');
    body.classList.toggle('dark-mode', !isDark);
    body.classList.toggle('light-mode', isDark);
    icon.setAttribute('data-lucide', isDark ? 'moon' : 'sun');
    lucide.createIcons();
});

<<<<<<< HEAD
// ══════════════════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════════════════
function timeAgo(ts) {
    const diff = Date.now() - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return mins + ' min ago';
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + ' hr ago';
    return Math.floor(hrs / 24) + ' days ago';
}

=======
// ═══════════════════════════════════════════════════════════
// TOAST
// ═══════════════════════════════════════════════════════════
function showToast(msg, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const iconName = type === 'success' ? 'check-circle' : type === 'error' ? 'alert-circle' : 'info';
    toast.innerHTML = `<i data-lucide="${iconName}"></i> ${msg}`;
    container.appendChild(toast);
    lucide.createIcons();
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ═══════════════════════════════════════════════════════════
// MOBILE SIDEBAR
// ═══════════════════════════════════════════════════════════
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
function toggleMobileSidebar() {
    const sidebar = document.querySelector('.dashboard-wrapper:not([style*="display: none"]):not([style*="display:none"]) .sidebar');
    if (sidebar) sidebar.classList.toggle('open');
}

<<<<<<< HEAD
// ══════════════════════════════════════════════════════════
// BOOT
// ══════════════════════════════════════════════════════════
window.addEventListener('DOMContentLoaded', async () => {
    createFloatingIcons();
    const { data: { session } } = await sb.auth.getSession();
    if (session) {
        await loadProfile(session.user);
        enterDashboard();
=======
// ═══════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════
window.addEventListener('DOMContentLoaded', () => {
    createFloatingIcons();
    const session = getSession();
    if (session) {
        currentRole = session.role;
        enterDashboard(session);
>>>>>>> a6e11cfdf1017307ae5a9347b64afdbb41d8714e
    }
});