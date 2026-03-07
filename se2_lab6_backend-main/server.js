require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 🔧 Mock Database (in-memory) for testing without MySQL
let moodsData = [];
let idCounter = 1;

console.log("✅ Mock database initialized (no MySQL required)");

app.get('/moods', (req, res) => {
    res.json(moodsData.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
});

app.post('/moods', (req, res) => {
    console.log('📥 POST /moods received:', req.body);
    const { mood_level, journal_entry } = req.body;
    
    // 🤖 AI Logic for Lab 6 Verification
    let ai_suggestion = "";
    if (mood_level <= 3) ai_suggestion = "It sounds like a tough day. Take a deep breath and remember it's okay to rest. 🌿";
    else if (mood_level <= 6) ai_suggestion = "You're holding steady. Small steps are still progress! ✨";
    else if (mood_level <= 8) ai_suggestion = "Solid energy! Keep focusing on what makes you happy. 🚀";
    else ai_suggestion = "Incredible vibes! You're absolutely glowing today! 🔥";

    const newMood = {
        id: idCounter++,
        mood_level: parseInt(mood_level),
        journal_entry,
        ai_response: ai_suggestion,
        created_at: new Date().toISOString()
    };

    moodsData.push(newMood);
    console.log('✅ Entry saved! Total entries:', moodsData.length);
    res.status(201).send({ 
        message: 'Mood recorded!', 
        ai_response: ai_suggestion 
    });
});

app.delete('/moods', (req, res) => {
    moodsData = [];
    idCounter = 1;
    res.status(200).send({ message: 'All moods deleted! 🧹' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`🚀 Server vibing on http://localhost:${PORT}`));