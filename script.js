lucide.createIcons();

function createFloatingIcons() {
    const bgContainer = document.getElementById('bgIcons');
    const iconNames = [
        'pi-square', 'flask-conical', 'book-open', 'atom', 'binary',
        'graduation-cap', 'microscope', 'calculator', 'globe', 'brain-circuit',
        'pencil', 'library', 'dna', 'sigma', 'functions', 'test-tube',
        'ruler', 'compass', 'orbit', 'shapes'
    ];

    const iconCount = 40; 

    for (let i = 0; i < iconCount; i++) {
        const iconTag = document.createElement('i');
        const randomIcon = iconNames[Math.floor(Math.random() * iconNames.length)];
        
        iconTag.setAttribute('data-lucide', randomIcon);
        iconTag.classList.add('icon-float');

        const top = Math.random() * 100;
        const left = Math.random() * 100;
        const size = Math.random() * (45 - 20) + 20; // Slightly larger
        const duration = Math.random() * (15 - 8) + 8;
        const delay = Math.random() * 5;

        iconTag.style.top = `${top}%`;
        iconTag.style.left = `${left}%`;
        iconTag.style.width = `${size}px`;
        iconTag.style.height = `${size}px`;
        iconTag.style.animation = `antigravity ${duration}s ease-in-out ${delay}s infinite`;

        bgContainer.appendChild(iconTag);
    }
    lucide.createIcons();
}

function showSection(sectionId) {
    document.querySelectorAll('section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
}

document.getElementById('getStartedBtn').addEventListener('click', () => showSection('roleSelection'));

function selectRole(role) {
    document.getElementById('authTitle').innerText = role === 'student' ? 'Student Login' : 'Teacher Login';
    showSection('authSection');
}

function toggleAuthMode(mode) {
    document.getElementById('loginForm').classList.toggle('hidden', mode === 'register');
    document.getElementById('registerForm').classList.toggle('hidden', mode === 'login');
}

function handleAuth(event) {
    event.preventDefault();
    document.getElementById('userNameDisplay').innerText = document.getElementById('regName')?.value || "User";
    showSection('dashboardSection');
}

document.getElementById('themeToggle').addEventListener('click', () => {
    const body = document.body;
    const themeIcon = document.getElementById('themeIcon');
    if (body.classList.contains('light-mode')) {
        body.classList.replace('light-mode', 'dark-mode');
        themeIcon.setAttribute('data-lucide', 'sun');
    } else {
        body.classList.replace('dark-mode', 'light-mode');
        themeIcon.setAttribute('data-lucide', 'moon');
    }
    lucide.createIcons();
});

window.addEventListener('DOMContentLoaded', createFloatingIcons);