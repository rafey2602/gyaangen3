const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const crypto   = require('crypto');
const db       = require('../db');

const router = express.Router();
const JWT_SECRET  = process.env.JWT_SECRET  || 'gyaangen_super_secret_change_in_prod';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

// ── Helpers ───────────────────────────────────────────────────────────────
function issueToken(user) {
    const jti = crypto.randomUUID();
    const token = jwt.sign(
        { sub: user.id, name: user.name, email: user.email, role: user.role, jti },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES }
    );
    // Store session
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    db.prepare(`INSERT INTO sessions (user_id, token_jti, expires_at) VALUES (?,?,?)`)
      .run(user.id, jti, expiresAt);
    return token;
}

function sanitize(user) {
    const { password, ...safe } = user;
    return safe;
}

// ── POST /api/auth/register ───────────────────────────────────────────────
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password || !role)
            return res.status(400).json({ error: 'All fields are required.' });

        if (!['student', 'teacher'].includes(role))
            return res.status(400).json({ error: 'Role must be student or teacher.' });

        if (password.length < 6)
            return res.status(400).json({ error: 'Password must be at least 6 characters.' });

        const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
        if (existing)
            return res.status(409).json({ error: 'An account with this email already exists.' });

        const hashed = await bcrypt.hash(password, 12);
        const result = db.prepare(
            `INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)`
        ).run(name.trim(), email.toLowerCase(), hashed, role);

        const user  = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
        const token = issueToken(user);

        res.status(201).json({ token, user: sanitize(user) });
    } catch (err) {
        console.error('[register]', err);
        res.status(500).json({ error: 'Registration failed. Please try again.' });
    }
});

// ── POST /api/auth/login ──────────────────────────────────────────────────
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password)
            return res.status(400).json({ error: 'Email and password are required.' });

        const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
        if (!user)
            return res.status(401).json({ error: 'Invalid email or password.' });

        const match = await bcrypt.compare(password, user.password);
        if (!match)
            return res.status(401).json({ error: 'Invalid email or password.' });

        // Update last login
        db.prepare(`UPDATE users SET last_login = datetime('now') WHERE id = ?`).run(user.id);

        const token = issueToken(user);
        res.json({ token, user: sanitize(user) });
    } catch (err) {
        console.error('[login]', err);
        res.status(500).json({ error: 'Login failed. Please try again.' });
    }
});

// ── POST /api/auth/logout ─────────────────────────────────────────────────
router.post('/logout', (req, res) => {
    const auth = req.headers.authorization;
    if (auth?.startsWith('Bearer ')) {
        try {
            const { jti } = jwt.verify(auth.slice(7), JWT_SECRET);
            db.prepare('DELETE FROM sessions WHERE token_jti = ?').run(jti);
        } catch (_) {}
    }
    res.json({ message: 'Logged out.' });
});

// ── GET /api/auth/me ──────────────────────────────────────────────────────
router.get('/me', (req, res) => {
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer '))
        return res.status(401).json({ error: 'Not authenticated.' });

    try {
        const payload = jwt.verify(auth.slice(7), JWT_SECRET);
        const session = db.prepare('SELECT id FROM sessions WHERE token_jti = ?').get(payload.jti);
        if (!session) return res.status(401).json({ error: 'Session expired.' });

        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
        if (!user) return res.status(404).json({ error: 'User not found.' });

        res.json({ user: sanitize(user) });
    } catch (err) {
        res.status(401).json({ error: 'Invalid or expired token.' });
    }
});

module.exports = router;
