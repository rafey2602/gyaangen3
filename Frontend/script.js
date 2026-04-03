/* ═══════════════════════════════════════════════════════════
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
lucide.createIcons();

function createFloatingIcons() {
    const bg = document.getElementById('bgIcons');
    const names = ['pi-square','flask-conical','book-open','atom','binary','graduation-cap',
        'microscope','calculator','globe','brain-circuit','pencil','library',
        'dna','sigma','test-tube','ruler','compass','shapes','star','aperture'];
    const variants = ['antigravity','antigravity2','antigravity3'];
    for (let i = 0; i < 36; i++) {
        const el = document.createElement('i');
        el.setAttribute('data-lucide', names[i % names.length]);
        el.classList.add('icon-float');
        const t = Math.random()*95, l = Math.random()*95, s = Math.random()*24+16;
        const d = Math.random()*12+8, dl = -(Math.random()*d);
        el.style.cssText = `top:${t}%;left:${l}%;width:${s}px;height:${s}px;animation:${variants[i%3]} ${d.toFixed(1)}s ease-in-out ${dl.toFixed(1)}s infinite;`;
        bg.appendChild(el);
    }
    lucide.createIcons();
}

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
    document.getElementById('authFlow').style.display = 'none';
    document.getElementById('studentDashboard').style.display = 'none';
    document.getElementById('teacherDashboard').style.display = 'none';
    document.getElementById('backBtn').style.display = 'none';

    if (['landingPage','roleSelection','authSection'].includes(sectionId)) {
        document.getElementById('authFlow').style.display = 'flex';
        document.querySelectorAll('.auth-flow section').forEach(s => s.classList.remove('active'));
        document.getElementById(sectionId).classList.add('active');
        if (!BACK_HIDDEN.includes(sectionId)) {
            document.getElementById('backBtn').style.display = 'flex';
        }
    } else if (sectionId === 'studentDashboard') {
        document.getElementById('studentDashboard').style.display = 'grid';
        document.getElementById('bgIcons').style.display = 'none';
    } else if (sectionId === 'teacherDashboard') {
        document.getElementById('teacherDashboard').style.display = 'grid';
        document.getElementById('bgIcons').style.display = 'none';
    }
}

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
});

function selectRole(role) {
    currentRole = role;
    document.getElementById('authTitle').innerText = role === 'student' ? 'Student Login' : 'Teacher Login';
    clearErrors();
    toggleAuthMode('login');
    navStack.push('roleSelection');
    showSection('authSection');
}

// ── Auth ──────────────────────────────────────────────────
function toggleAuthMode(mode) {
    document.getElementById('loginForm').classList.toggle('hidden', mode === 'register');
    document.getElementById('registerForm').classList.toggle('hidden', mode !== 'register');
    clearErrors();
}

function clearErrors() {
    ['loginError','registerError'].forEach(id => {
        const el = document.getElementById(id);
        el.textContent = ''; el.style.display = 'none';
    });
}

function togglePass(inputId, btn) {
    const input = document.getElementById(inputId);
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.querySelector('i').setAttribute('data-lucide', isHidden ? 'eye-off' : 'eye');
    lucide.createIcons();
}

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

    saveSession(user);
    enterDashboard(user);
}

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
    circle.style.stroke = level.color;
    document.getElementById('gaugeValue').textContent = avgScore.toFixed(2);
    document.getElementById('gaugeValue').style.color = level.color;
    document.getElementById('gaugeLabel').textContent = level.label;
    document.getElementById('gaugeLabel').style.color = level.color;

    // Heatmap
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
    }).join('');
    lucide.createIcons();
}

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
    document.getElementById('quizActiveTitle').textContent = quiz.title;
    renderQuizQuestion();
    startQuizTimer();
    switchStudentView('stuQuizActive');
}

function renderQuizQuestion() {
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
    document.getElementById('quizCounter').textContent = `${quizState.qIndex + 1} / ${total}`;
    document.getElementById('quizProgressFill').style.width = `${((quizState.qIndex + 1) / total) * 100}%`;
    document.getElementById('quizPrevBtn').style.visibility = quizState.qIndex === 0 ? 'hidden' : 'visible';
    document.getElementById('quizNextBtn').textContent = quizState.qIndex === total - 1 ? 'Submit ✓' : 'Next →';
}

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

function startQuizTimer() {
    if (quizState.timerId) clearInterval(quizState.timerId);
    quizState.timerId = setInterval(() => {
        quizState.timeLeft--;
        const m = Math.floor(quizState.timeLeft / 60);
        const s = quizState.timeLeft % 60;
        document.getElementById('quizTimerText').textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
        if (quizState.timeLeft <= 0) submitQuiz();
    }, 1000);
}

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
    document.getElementById('resultIcon').textContent = pct >= 80 ? '🎉' : pct >= 50 ? '💪' : '📚';
    document.getElementById('resultTitle').textContent = pct >= 80 ? 'Excellent!' : pct >= 50 ? 'Good Effort!' : 'Keep Practicing!';
    document.getElementById('resultSubtitle').textContent = `You scored ${pct}% on this quiz`;
    document.getElementById('resultPct').textContent = `${pct}%`;
    document.getElementById('resultCorrect').textContent = correct;
    document.getElementById('resultWrong').textContent = qs.length - correct;
    const min = Math.floor(elapsed / 60), sec = elapsed % 60;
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
function switchTeacherView(viewId, navEl) {
    document.querySelectorAll('#teacherDashboard .view').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    if (navEl) {
        document.querySelectorAll('#teacherDashboard .nav-item:not(.logout)').forEach(n => n.classList.remove('active'));
        navEl.classList.add('active');
    }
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
    const isDark = body.classList.contains('dark-mode');
    body.classList.toggle('dark-mode', !isDark);
    body.classList.toggle('light-mode', isDark);
    icon.setAttribute('data-lucide', isDark ? 'moon' : 'sun');
    lucide.createIcons();
});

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
function toggleMobileSidebar() {
    const sidebar = document.querySelector('.dashboard-wrapper:not([style*="display: none"]):not([style*="display:none"]) .sidebar');
    if (sidebar) sidebar.classList.toggle('open');
}

// ═══════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════
window.addEventListener('DOMContentLoaded', () => {
    createFloatingIcons();
    const session = getSession();
    if (session) {
        currentRole = session.role;
        enterDashboard(session);
    }
});