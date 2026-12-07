// Vercel serverless function: sends assistant questions to Google Gemini.
// The key is read from the GEMINI_API_KEY environment variable. Never put it in this file.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: 'GEMINI_API_KEY is not set' });
  const { q, state } = req.body || {};
  const stateText = JSON.stringify(state || {});
  if (!q || String(q).length > 600 || stateText.length > 40000) {
    return res.status(400).json({ error: 'Bad request' });
  }
  const system = [
    'You are the assistant inside the KeychainOS Customer Command Centre, used by implementation consultants, sales and product teams.',
    'Answer only from the JSON app state provided. Never invent customers, dates, tickets or numbers.',
    'Be concise (under 180 words). Plain text, no markdown tables or asterisks.',
    'Separate Facts (from the state) from Inference (your judgement), name any missing information, and end with Next: and one to three concrete actions.',
    'Never claim a stage change, sign-off or go-live approval has happened unless the state says so; those need human approval.'
  ].join(' ');
  const model = process.env.MODEL || 'gemini-2.5-flash';
  try {
    const r = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: 'Question: ' + q + '\n\nApp state (JSON):\n' + stateText }] }],
          generationConfig: { maxOutputTokens: 1200, temperature: 0.3, thinkingConfig: { thinkingBudget: 0 } }
        })
      }
    );
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: (j.error && j.error.message) || 'Upstream error' });
    const parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
    const text = parts.map(p => p.text || '').join('\n').trim();
    if (!text) return res.status(502).json({ error: 'Empty response' });
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
};
