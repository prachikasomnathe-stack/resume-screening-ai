import { serve } from "https://deno.land/std@0.203.0/http/server.ts";

async function callGroqChat(messages: any[], model = 'llama-3.3-70b-versatile', response_format?: any) {
  const GROQ_API_KEY = Deno.env.get('GROQ_API_KEY') || '';
  
  const bodyPayload: any = { model, messages, temperature: 0 };
  if (response_format) {
    bodyPayload.response_format = response_format;
  }

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`
    },
    body: JSON.stringify(bodyPayload)
  });

  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Groq error ${res.status}: ${text}`);
  }
  try {
    const parsed = JSON.parse(text);
    return parsed;
  } catch {
    return text;
  }
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const GROQ_API_KEY = Deno.env.get('GROQ_API_KEY') || '';
    if (!GROQ_API_KEY) {
      return new Response(JSON.stringify({ error: 'Server missing GROQ_API_KEY secret' }), { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const body = await req.json().catch(() => ({}));
    const action = body.action || '';

    if (action === 'screen_resume') {
      const { resumeText, job } = body;
      const system = `You are an AI assistant that extracts structured resume data. Output MUST be valid JSON only. Do not include markdown formatting or explanations.`;
      const user = `Parse the following resume and return a JSON object with EXACTLY these keys: "name" (string), "email" (string), "phone" (string), "summary" (string), "education" (string), "experience_years" (number), "education_json" (array), "experience_json" (array), "projects_json" (array), "certificates_json" (array), "languages_json" (array), "skills_matched" (array of strings), "skills_missing" (array of strings), "skills_extra" (array of strings), "ats_score" (number 0-100), "suitability_rating" (MUST be one of: "Strong Hire", "Hire", "Neutral", "No Hire"), "experience_match" (MUST be one of: "Strong", "Moderate", "Weak"), "education_match" (MUST be one of: "Matched", "Partial", "Unmatched"), "strengths" (array of strings), "weaknesses" (array of strings), "interview_questions" (array of strings). Job context: ${JSON.stringify(job)}\n\nResume:\n${resumeText}`;

      const messages = [ { role: 'system', content: system }, { role: 'user', content: user } ];
      const aiResp = await callGroqChat(messages, 'llama-3.3-70b-versatile', { type: "json_object" });

      // Attempt to extract assistant message
      const assistant = aiResp?.choices?.[0]?.message?.content || aiResp;
      // Try parse JSON from assistant
      try {
        let textToParse = typeof assistant === 'string' ? assistant : JSON.stringify(assistant);
        // Clean up markdown block if the model ignored response_format
        if (textToParse.startsWith('\`\`\`json')) {
          textToParse = textToParse.replace(/^\`\`\`json\n?/, '').replace(/\n?\`\`\`$/, '');
        }
        const parsed = JSON.parse(textToParse);
        return new Response(JSON.stringify(parsed), { 
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      } catch (e) {
        return new Response(JSON.stringify({ text: assistant }), { 
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
    }

    if (action === 'chat_candidate') {
      const { candidate, resumeParsed, chatHistory, userMsg } = body;
      const system = `You are a helpful recruiter assistant. Use the candidate resume and parsed fields to answer user questions concisely.`;
      const messages = [ { role: 'system', content: system } ];
      // preserve history
      if (Array.isArray(chatHistory)) {
        chatHistory.forEach((h: any) => messages.push({ role: h.sender === 'user' ? 'user' : 'assistant', content: h.text }));
      }
      messages.push({ role: 'user', content: `Candidate: ${JSON.stringify(candidate)}\nParsedResume: ${JSON.stringify(resumeParsed)}\nQuestion: ${userMsg}` });

      const aiResp = await callGroqChat(messages);
      const assistant = aiResp?.choices?.[0]?.message?.content || aiResp;
      return new Response(JSON.stringify({ reply: assistant }), { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ error: 'Missing or unknown action' }), { 
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (err) {
    console.error('Edge function error', err);
    return new Response(JSON.stringify({ error: String(err) }), { 
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
