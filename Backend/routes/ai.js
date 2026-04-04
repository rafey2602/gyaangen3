const express = require('express');
const router = express.Router();

// The API key should ideally be loaded from process.env, 
// using a fallback here for the project's current state.
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyCY4W9yQJmAPv3ZotwPlMkBZz9fA-CULhs';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

router.post('/', async (req, res) => {
    try {
        const response = await fetch(GEMINI_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            return res.status(response.status).json(data);
        }
        
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: { message: error.message || 'Failed to fetch from Gemini AI' } });
    }
});

module.exports = router;
