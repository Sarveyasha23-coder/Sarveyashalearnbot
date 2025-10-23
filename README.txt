LearnBot Render-ready folder

How to deploy on Render:
1. Create a GitHub repo and upload all files from this folder
2. In Render, New -> Web Service -> Connect GitHub -> select repo
3. Build Command: npm install
4. Start Command: node server.js
5. Set Environment Variable: OPENAI_API_KEY = sk-... (your key)
6. Deploy and wait a few minutes. Open your site URL and append /index.html if needed.

Before deploying, you can run locally:
1. npm install
2. node server.js
3. Open http://localhost:3000
