<template>
  <div class="wellness-app">
    <div class="content-wrapper">
      <header class="hero">
        <div class="logo"></div>
        <h1>Wellness Tracker</h1>
        <p>Your mental health journey, one day at a time.</p>
      </header>

      <div class="main-layout">
        <section class="history-section">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <h3>Recent Reflections</h3>
            <button @click="clearHistory" style="background: #ff6b6b; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 12px;">
              Clear All
            </button>
          </div>
          <div class="history-scroll">
            <div v-if="history.length === 0" class="empty-state">No entries yet. Start tracking!</div>
            <div v-for="item in history" :key="item.id" class="mood-card">
              <div class="mood-badge" :style="{ backgroundColor: getMoodColor(item.mood_level) }">
                {{ item.mood_level }}
              </div>
              <div class="mood-info">
                <p>{{ item.journal_entry }}</p>
                <small>{{ new Date(item.created_at).toLocaleString() }}</small>
              </div>
            </div>
          </div>
        </section>

        <section class="card input-section">
          <h3>How are you today?</h3>
          <div class="mood-selector">
            <div class="emoji-display">{{ moodEmoji }}</div>
            <input v-model="newEntry.mood_level" type="range" min="1" max="10" class="slider">
            <div class="score-label">{{ getMoodLabel() }} - <strong>{{ newEntry.mood_level }}</strong> / 10</div>
          </div>
          
          <div class="input-group">
            <label>Journal Entry</label>
            <textarea v-model="newEntry.journal_entry" placeholder="What's on your mind, Kent?"></textarea>
          </div>

          <div v-if="aiMessage" class="ai-box">
            <strong>✨ AI Counselor:</strong>
            <p>{{ aiMessage }}</p>
          </div>

          <button @click="saveMood" class="btn-primary" :disabled="isSubmitting">
            {{ isSubmitting ? 'Saving...' : 'Save Reflection' }}
          </button>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';

const history = ref([]);
const isSubmitting = ref(false);
const aiMessage = ref('');
const newEntry = ref({ mood_level: 5, journal_entry: '' });

// 🚀 LIVE API URL (Replacing localhost for production) [cite: 2026-02-21]
const API_URL = 'http://localhost:3000';

const moodEmoji = computed(() => {
  const val = newEntry.value.mood_level;
  if (val <= 2) return '😫';
  if (val <= 4) return '😕';
  if (val <= 6) return '😐';
  if (val <= 8) return '🙂';
  return '🤩';
});

const fetchHistory = async () => {
  try {
    const res = await axios.get(`${API_URL}/moods`);
    history.value = res.data;
  } catch (err) { 
    console.error("Cloud API error:", err); 
  }
};

const saveMood = async () => {
  const entry = newEntry.value.journal_entry.trim();
  
  // Validation: Check if entry is not empty
  if (!entry) return alert("Write a note first!");
  
  // Validation: Check for keyboard smash (too many repeated characters)
  const charFreq = {};
  for (let char of entry.toLowerCase()) {
    if (char !== ' ') charFreq[char] = (charFreq[char] || 0) + 1;
  }
  const maxFreq = Math.max(...Object.values(charFreq));
  if (maxFreq > entry.length * 0.7) return alert("Please write a real entry! 😊");
  
  // Prevent duplicate submissions (already submitting)
  if (isSubmitting.value) return;
  
  isSubmitting.value = true;
  aiMessage.value = ''; 
  
  try {
    const response = await axios.post(`${API_URL}/moods`, {
      mood_level: parseInt(newEntry.value.mood_level),
      journal_entry: entry
    });
    
    aiMessage.value = response.data.ai_response || "✨ Entry saved! Keep reflecting.";
    newEntry.value.journal_entry = '';
    await fetchHistory();
    alert("Saved successfully! ✅ Check out your AI response.");
  } catch (err) {
    console.error("Error:", err);
    alert("The Cloud API is waking up... give it 30 seconds and try again!");
  } finally { 
    isSubmitting.value = false; 
  }
};

const getMoodColor = (s) => s >= 8 ? '#6C63FF' : s >= 5 ? '#F6C84C' : '#FF6B6B';

const getMoodLabel = () => {
  const val = newEntry.value.mood_level;
  if (val <= 2) return 'Struggling';
  if (val <= 4) return 'Rough Day';
  if (val <= 6) return 'Neutral';
  if (val <= 8) return 'Good';
  return 'Excellent';
};

const clearHistory = async () => {
  if (!confirm("Delete all mood entries? This cannot be undone!")) return;
  
  try {
    await axios.delete(`${API_URL}/moods`);
    history.value = [];
    alert("All entries cleared! 🧹");
  } catch (err) {
    console.error("Error clearing history:", err);
    alert("Failed to clear entries. Backend might not support this yet.");
  }
};

onMounted(fetchHistory);
</script>

<style scoped>
.wellness-app { 
  background: linear-gradient(135deg, #f8f9fa 0%, #f0f4f8 100%);
  min-height: 100vh; 
  width: 100vw; 
  display: flex; 
  justify-content: center; 
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif; 
  color: #202124; 
}

.content-wrapper { 
  width: 100%; 
  max-width: 1100px; 
  padding: 80px 24px; 
}

.hero { 
  text-align: center; 
  margin-bottom: 80px; 
}

.hero .logo { 
  font-size: 2.2rem; 
  margin-bottom: 16px;
}

.hero h1 { 
  font-size: 3.2rem; 
  margin: 0; 
  font-weight: 300; 
  letter-spacing: -0.5px; 
  color: #202124;
  background: linear-gradient(45deg, #4285F4, #EA4335, #FBBC04, #34A853);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero p { 
  font-size: 1.1rem; 
  color: #5f6368; 
  margin: 12px 0 0; 
  font-weight: 400; 
}

.main-layout { 
  display: grid; 
  grid-template-columns: 1fr 1.15fr; 
  gap: 60px; 
  align-items: start; 
}

@media (max-width: 900px) {
  .main-layout { grid-template-columns: 1fr; }
}

.card { 
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  padding: 40px; 
  border-radius: 24px; 
  position: sticky;
  top: 40px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.card h3 { 
  margin-top: 0; 
  margin-bottom: 28px; 
  font-size: 1.3rem; 
  font-weight: 500; 
  color: #202124; 
}

.emoji-display { 
  font-size: 4.5rem; 
  margin-bottom: 24px; 
}

.mood-selector { 
  margin-bottom: 32px; 
}

.slider { 
  width: 100%; 
  height: 8px;
  margin: 28px 0; 
  accent-color: #4285F4; 
  cursor: pointer;
  border-radius: 4px;
  appearance: none;
  -webkit-appearance: none;
}

.slider::-webkit-slider-thumb {
  appearance: none;
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #4285F4;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(66, 133, 244, 0.3);
}

.slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #4285F4;
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 8px rgba(66, 133, 244, 0.3);
}

.score-label { 
  text-align: center; 
  font-size: 0.95rem; 
  color: #5f6368; 
}

.input-group { 
  margin-top: 32px; 
}

.input-group label { 
  display: block; 
  font-size: 0.95rem; 
  margin-bottom: 10px; 
  color: #202124; 
  font-weight: 500; 
}

textarea { 
  width: 100%; 
  height: 110px; 
  padding: 14px; 
  border: 1px solid #dadce0; 
  border-radius: 12px; 
  box-sizing: border-box; 
  resize: none; 
  font-size: 0.95rem;
  font-family: inherit;
  transition: all 0.2s;
  background: rgba(255, 255, 255, 0.6);
}

textarea:focus {
  outline: none;
  border-color: #4285F4;
  background: white;
  box-shadow: 0 0 0 3px rgba(66, 133, 244, 0.1);
}

.btn-primary { 
  width: 100%; 
  padding: 13px; 
  background: linear-gradient(90deg, #4285F4 0%, #34A853 100%);
  color: white; 
  border: none; 
  border-radius: 12px; 
  font-weight: 500; 
  cursor: pointer; 
  margin-top: 28px; 
  font-size: 0.95rem;
  transition: all 0.2s;
  box-shadow: 0 2px 8px rgba(66, 133, 244, 0.2);
}

.btn-primary:hover:not(:disabled) { 
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(66, 133, 244, 0.3);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.ai-box { 
  margin: 28px 0; 
  padding: 18px; 
  background: linear-gradient(135deg, rgba(66, 133, 244, 0.08) 0%, rgba(52, 168, 83, 0.08) 100%);
  border-radius: 12px; 
  text-align: left;
  border-left: 3px solid #4285F4;
}

.ai-box strong { 
  display: block; 
  margin-bottom: 8px; 
  color: #202124; 
  font-weight: 500;
}

.ai-box p { 
  margin: 0; 
  color: #5f6368; 
  font-size: 0.95rem; 
  line-height: 1.6;
}

.history-section { }

.history-section h3 { 
  margin-top: 0; 
  margin-bottom: 28px; 
  font-size: 1.3rem;
  font-weight: 500;
  color: #202124;
}

.history-scroll { 
  max-height: 75vh; 
  overflow-y: auto; 
}

.history-scroll::-webkit-scrollbar { width: 6px; }
.history-scroll::-webkit-scrollbar-track { background: transparent; }
.history-scroll::-webkit-scrollbar-thumb { background: #dadce0; border-radius: 3px; }
.history-scroll::-webkit-scrollbar-thumb:hover { background: #bdc1c6; }

.mood-card { 
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
  margin-bottom: 14px; 
  padding: 18px; 
  border-radius: 12px; 
  display: flex; 
  align-items: flex-start; 
  gap: 16px; 
  border: 1px solid rgba(255, 255, 255, 0.8);
  transition: all 0.2s;
}

.mood-card:hover {
  border-color: #dadce0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.mood-badge { 
  min-width: 48px; 
  width: 48px;
  height: 48px;
  border-radius: 50%; 
  color: white; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  font-weight: 600; 
  font-size: 1.1rem;
  flex-shrink: 0;
  background: linear-gradient(135deg, #4285F4, #34A853);
}

.mood-info p { 
  margin: 0; 
  font-size: 0.95rem; 
  line-height: 1.6; 
  color: #202124;
}

.mood-info small { 
  color: #9aa0a6; 
  display: block; 
  margin-top: 6px; 
  font-size: 0.85rem;
}

.empty-state { 
  text-align: center; 
  color: #dadce0; 
  margin-top: 50px; 
  font-size: 0.95rem;
}
</style>