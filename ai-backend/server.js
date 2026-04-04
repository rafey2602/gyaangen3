require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: '*' }));
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'AIzaSyCY4W9yQJmAPv3ZotwPlMkBZz9fA-CULhs');

app.post('/api/ai', async (req, res) => {
    try {
        // Support Gemini format sent from frontend
        let prompt = '';
        if (req.body.contents && req.body.contents[0]?.parts) {
            prompt = req.body.contents[0].parts[0].text;
        } else {
            prompt = JSON.stringify(req.body);
        }

        if (!prompt) {
            return res.status(400).json({ error: { message: "Missing prompt payload." } });
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        
        // Return Gemini JSON format exactly as frontend expects
        res.json({
            candidates: [
                {
                    content: {
                        parts: [
                            { text: responseText }
                        ]
                    }
                }
            ]
        });

    } catch (error) {
        console.error('Gemini API Error:', error);
        res.status(500).json({ error: { message: error.message || 'Failed to generate content.' } });
    }
});

app.listen(PORT, () => {
    console.log(`✅ Backend server listening on http://localhost:${PORT}`);
});
