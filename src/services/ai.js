import { supabase } from '../lib/supabaseClient';

const USE_LOCAL_EDGE = import.meta.env.VITE_USE_LOCAL_EDGE === 'true';

const GROQ_KEY = import.meta.env.VITE_GROQ_API_KEY;

async function invokeEdge(payload) {
  // If user provided an API key in .env, call Groq directly from the client (development only)
  if (GROQ_KEY) {
    console.debug('[AI] Using direct Groq API fallback');
    const system = payload.action === 'chat_candidate' 
      ? 'You are a helpful recruiter assistant. Use the candidate resume and parsed fields to answer user questions concisely.'
      : 'You are an AI assistant that extracts structured resume data.';
      
    let userMsg = '';
    let messages = [{ role: 'system', content: system }];
    
    if (payload.action === 'screen_resume') {
      userMsg = `Parse the following resume and return a JSON object with keys: name, email, phone, summary, education, experience_years, education_json, experience_json, projects_json, certificates_json, languages_json, skills_matched, skills_missing, skills_extra, ats_score, suitability_rating, strengths, weaknesses, interview_questions. Job context: ${JSON.stringify(payload.job)}\nResume:\n${payload.resumeText}`;
      messages.push({ role: 'user', content: userMsg });
    } else if (payload.action === 'chat_candidate') {
      if (Array.isArray(payload.chatHistory)) {
        payload.chatHistory.forEach(h => messages.push({ role: h.sender === 'user' ? 'user' : 'assistant', content: h.text }));
      }
      userMsg = `Candidate: ${JSON.stringify(payload.candidate)}\nParsedResume: ${JSON.stringify(payload.resumeParsed)}\nQuestion: ${payload.userMsg}`;
      messages.push({ role: 'user', content: userMsg });
    }

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GROQ_KEY}` },
      body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages, temperature: 0 })
    });
    
    if (!res.ok) throw new Error(`Groq API error ${res.status}`);
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (payload.action === 'screen_resume') {
      try { return typeof content === 'string' ? JSON.parse(content) : content; } catch(e) { return content; }
    } else {
      return { reply: content };
    }
  }

  // Dev fallback: call a local mock server to simulate the Supabase Edge Function
  if (USE_LOCAL_EDGE) {
    console.debug('[AI] Invoking local edge with payload', payload.action || payload);
    const res = await fetch('http://localhost:8787/openai-ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      console.error('[AI] Local edge error', res.status, text);
      throw new Error(`Local edge returned ${res.status}`);
    }
    const json = await res.json();
    console.debug('[AI] Local edge response', json);
    return json;
  }

  if (!supabase) throw new Error('Supabase client not initialized');

  const resp = await supabase.functions.invoke('openai-ai', {
    body: JSON.stringify(payload),
  });

  if (resp?.error) throw resp.error;

  // resp.data may be a string or already-parsed object
  const data = resp?.data;
  try {
    return typeof data === 'string' ? JSON.parse(data) : data;
  } catch (e) {
    return data;
  }
}

export async function screenResumeAI(resumeText, job) {
  const payload = { action: 'screen_resume', resumeText, job };
  return await invokeEdge(payload);
}

export async function chatWithCandidateAI(candidate, resumeParsed, chatHistory, userMsg) {
  const payload = { action: 'chat_candidate', candidate, resumeParsed, chatHistory, userMsg };
  const result = await invokeEdge(payload);
  // Edge function returns { reply: string } or similar
  if (result && typeof result === 'object' && 'reply' in result) return result.reply;
  return result;
}

export default {
  screenResumeAI,
  chatWithCandidateAI,
};
