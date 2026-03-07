# se2_lab6_back

Backend for SE2 Lab 6

What is included
- `server.js` - Express API with `/moods` GET and POST endpoints.
- `package.json` - dependencies and start script (`node server.js`).
- `lab3_schema.sql` - SQL to create the `moods` table.
- `.env.example` - shows required environment variables (do NOT commit secrets).
- `ethics_reflection.txt` - the lab ethics answers for submission.

Deployment notes
- The backend is intended to run on Render. Key Render settings:
  - Build command: `npm install`
  - Start command: `node server.js`
  - Environment variables required: `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`, `PORT` (optional)

Database
- A MySQL instance (Railway recommended for the lab) must host the `moods` table. Use `lab3_schema.sql` to create the table if needed.

Testing the API (PowerShell)
```powershell
Invoke-WebRequest -Uri 'https://<your-backend>/moods' -UseBasicParsing
$body = @{ mood_level = 8; journal_entry = "Testing" } | ConvertTo-Json
Invoke-RestMethod -Uri 'https://<your-backend>/moods' -Method POST -Body $body -ContentType 'application/json'
```

Security
- Do not commit `.env` or any secrets. Use Render environment variables for production secrets.
