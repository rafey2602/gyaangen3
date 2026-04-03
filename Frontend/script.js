// ── Config ────────────────────────────────────────────────────────────────
const ANIM_VARIANTS = ['antigravity', 'antigravity2', 'antigravity3'];

// Navigation history stack
const navStack = [];
let currentRole = null;

// ── Init ──────────────────────────────────────────────────────────────────
lucide.createIcons();

function createFloatingIcons() {
    const bgContainer = document.getElementById('bgIcons');
    const iconNames = [
        'pi-square', 'flask-conical', 'book-open', 'atom', 'binary',
        'graduation-cap', 'microscope', 'calculator', 'globe', 'brain-circuit',
        'pencil', 'library', 'dna', 'sigma', 'test-tube',
        'ruler', 'compass', 'shapes', 'star', 'aperture'
    ];
    const iconCount = 42;
    for (let i = 0; i < iconCount; i++) {
        const el = document.createElement('i');
        el.setAttribute('data-lucide', iconNames[i % iconNames.length]);
        el.classList.add('icon-float');
        const top      = Math.random() * 95;
        const left     = Math.random() * 95;
        const size     = Math.random() * 28 + 18;
        const duration = Math.random() * 10 + 9;
        const delay    = -(Math.random() * duration);
        const variant  = ANIM_VARIANTS[i % ANIM_VARIANTS.length];
        el.style.cssText = `top:${top}%;left:${left}%;width:${size}px;height:${size}px;animation:${variant} ${duration.toFixed(2)}s ease-in-out ${delay.toFixed(2)}s infinite;`;
        bgContainer.appendChild(el);
    }
    lucide.createIcons();
}

// ── Navigation ────────────────────────────────────────────────────────────
const BACK_HIDDEN_SECTIONS = ['landingPage', 'dashboardSection'];

function showSection(sectionId) {
    const current = document.querySelector('section.active');
    if (current) navStack.push(current.id);

    document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');

    // Show/hide back button
    const backBtn = document.getElementById('backBtn');
    backBtn.style.display = BACK_HIDDEN_SECTIONS.includes(sectionId) ? 'none' : 'flex';
}

function goBack() {
    if (!navStack.length) return;
    const prev = navStack.pop();
    document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
    document.getElementById(prev).classList.add('active');

    const backBtn = document.getElementById('backBtn');
    backBtn.style.display = BACK_HIDDEN_SECTIONS.includes(prev) ? 'none' : 'flex';
}

// ── Role Selection ────────────────────────────────────────────────────────
document.getElementById('getStartedBtn').addEventListener('click', () => {
    navStack.length = 0; // fresh stack from landing
    showSection('roleSelection');
});

function selectRole(role) {
    currentRole = role;
    document.getElementById('authTitle').innerText =
        role === 'student' ? 'Student Login' : 'Teacher Login';

    // Reset forms & errors when arriving fresh
    clearErrors();
    toggleAuthMode('login');
    showSection('authSection');
}

// ── Auth mode toggle ───────────────────────────────────────────────────────
function toggleAuthMode(mode) {
    document.getElementById('loginForm').classList.toggle('hidden', mode === 'register');
    document.getElementById('registerForm').classList.toggle('hidden', mode !== 'register');
    clearErrors();
}

function clearErrors() {
    document.getElementById('loginError').textContent = '';
    document.getElementById('loginError').style.display = 'none';
    document.getElementById('registerError').textContent = '';
    document.getElementById('registerError').style.display = 'none';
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
    el.textContent = msg;
    el.style.display = 'flex';
    // Shake animation
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
}

// ── localStorage helpers ──────────────────────────────────────────────────
function getUsers() {
    return JSON.parse(localStorage.getItem('gg_users') || '[]');
}
function saveUsers(users) {
    localStorage.setItem('gg_users', JSON.stringify(users));
}
function saveSession(user) {
    localStorage.setItem('gg_session', JSON.stringify(user));
}
function getSession() {
    return JSON.parse(localStorage.getItem('gg_session') || 'null');
}

// ── Register ──────────────────────────────────────────────────────────────
function handleRegister(e) {
    e.preventDefault();
    const name     = document.getElementById('regName').value.trim();
    const email    = document.getElementById('regEmail').value.trim().toLowerCase();
    const pass     = document.getElementById('regPass').value;
    const confirm  = document.getElementById('regConfirm').value;

    if (pass.length < 6) {
        return showError('registerError', '⚠ Password must be at least 6 characters.');
    }
    if (pass !== confirm) {
        return showError('registerError', '⚠ Passwords do not match.');
    }

    const users = getUsers();
    if (users.find(u => u.email === email)) {
        return showError('registerError', '⚠ An account with this email already exists.');
    }

    const newUser = { name, email, password: pass, role: currentRole };
    users.push(newUser);
    saveUsers(users);
    saveSession(newUser);

    enterDashboard(newUser);
}

// ── Login ─────────────────────────────────────────────────────────────────
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const pass  = document.getElementById('loginPass').value;

    const users = getUsers();
    const user  = users.find(u => u.email === email);

    if (!user) {
        return showError('loginError', '⚠ User not found. Please register first.');
    }
    if (user.password !== pass) {
        return showError('loginError', '⚠ Incorrect password.');
    }

    saveSession(user);
    enterDashboard(user);
}

// ── Dashboard ─────────────────────────────────────────────────────────────
function enterDashboard(user) {
    document.getElementById('userNameDisplay').innerText = user.name;
    document.getElementById('welcomeMsg').innerText      = `Welcome back, ${user.name.split(' ')[0]} 👋`;
    // Avatar initials
    const av = document.getElementById('userAvatar');
    if (av) av.innerText = user.name.charAt(0).toUpperCase();
    navStack.length = 0;
    showSection('dashboardSection');
}

function handleLogout() {
    localStorage.removeItem('gg_session');
    navStack.length = 0;
    document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
    document.getElementById('landingPage').classList.add('active');
    document.getElementById('backBtn').style.display = 'none';
}

// ── Theme ─────────────────────────────────────────────────────────────────
document.getElementById('themeToggle').addEventListener('click', () => {
    const body   = document.body;
    const icon   = document.getElementById('themeIcon');
    const isDark = body.classList.contains('dark-mode');
    body.classList.toggle('dark-mode', !isDark);
    body.classList.toggle('light-mode', isDark);
    icon.setAttribute('data-lucide', isDark ? 'moon' : 'sun');
    lucide.createIcons();
});

// ── Auto-restore session ──────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
    createFloatingIcons();
    const session = getSession();
    if (session) enterDashboard(session);
});