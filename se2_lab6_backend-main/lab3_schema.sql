-- Lab 3 schema: moods table
CREATE TABLE IF NOT EXISTS moods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mood_level INT NOT NULL,
  journal_entry TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
