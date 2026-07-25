// Simple local mock server to emulate the Supabase Edge Function for development
import http from 'node:http';

const port = process.env.MOCK_EDGE_PORT || 8787;

const server = http.createServer(async (req, res) => {
  // Basic CORS handling for browser dev
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.end();
  if (req.method !== 'POST') return res.end('OK');
  let body = '';
  req.on('data', chunk => body += chunk.toString());
  req.on('end', () => {
    try {
      const payload = JSON.parse(body || '{}');
      console.log('Mock server received action:', payload.action);
      const action = payload.action || '';
      if (action === 'screen_resume') {
        // Return a deterministic fake response
        const result = {
          name: 'Jane Doe',
          email: 'jane.doe@example.com',
          phone: '+1 555 0100',
          summary: 'Experienced software engineer with expertise in backend systems.',
          education: 'B.Sc. Computer Science',
          experience_years: 6,
          education_json: [],
          experience_json: [],
          projects_json: [],
          certificates_json: [],
          languages_json: [],
          skills_matched: ['JavaScript', 'Node.js'],
          skills_missing: ['Go'],
          skills_extra: [],
          ats_score: 82,
          suitability_rating: 'Strong'
        };
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(result));
      }

      if (action === 'chat_candidate') {
        const reply = { reply: `Mock reply: received question "${payload.userMsg || ''}"` };
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(reply));
      }

      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'unknown action' }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: String(err) }));
    }
  });
});

server.listen(port, () => {
  console.log(`Mock Edge Function listening on http://localhost:${port}/openai-ai`);
});
