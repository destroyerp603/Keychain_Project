# Keychain Customer Command Centre

Static app (`index.html`) plus one serverless function (`api/chat.js`) for the live assistant (Google Gemini).

## Repo layout
```
index.html
api/chat.js
README.md
```

## Deploy on Vercel
1. Push these files to a GitHub repo, keeping `chat.js` inside the `api` folder.
2. In Vercel: Add New > Project > import the repo. Framework preset: Other. Deploy.
3. Project Settings > Environment Variables: add `GEMINI_API_KEY` (your key). Optional: `MODEL` (default `gemini-2.5-flash`). Redeploy.
4. Without the key, or if the call fails, the assistant falls back to rule-based answers and labels them.

## Notes
- All integrations (Gmail, Slack, Calendar, Drive, Linear, KeychainOS) are simulated. Data lives in the browser (localStorage).
- Never commit the API key to GitHub. Keep it only in Vercel environment variables.
