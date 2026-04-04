const express = require('express');
const cors    = require('cors');
const path    = require('path');

// Bootstrap DB (creates tables if first run)
require('./db');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────────────
app.use(cors({ origin: '*', methods: ['GET','POST','PUT','DELETE','OPTIONS'] }));
app.use(express.json());

// Serve Frontend statically (optional — so you can open via backend too)
app.use(express.static(path.join(__dirname, '..', 'Frontend')));

// ── Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/ai', require('./routes/ai'));

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

// Fallback → serve frontend index.html for any non-API route
app.get(/^(?!\/api).*$/, (_, res) =>
    res.sendFile(path.join(__dirname, '..', 'Frontend', 'index.html'))
);

// ── Start ─────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🚀 GyanGen Backend running at http://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});
