const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');
const env = fs.readFileSync('.env', 'utf8').split('\n').reduce((acc, line) => {
  const [k, ...v] = line.split('=');
  if (k && v) acc[k.trim()] = v.join('=').trim().replace(/['"]/g, '');
  return acc;
}, {});
const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

async function testInsert() {
  const candId = `cand-${Date.now()}`;
  const appId = `app-${Date.now()}`;
  const resId = `res-${Date.now()}`;
  
  const newCand = {
    id: candId,
    name: 'Test',
    email: 'test@example.com',
    phone: '123',
    education: 'Test Edu',
    experience_years: 0,
    summary: 'Summ',
    resume_url: '',
    created_at: new Date().toISOString()
  };
  
  const newApp = {
    id: appId,
    candidate_id: candId,
    job_id: 'dummy',
    ats_score: 70,
    suitability_rating: 'Neutral',
    experience_match: 'Moderate',
    education_match: 'Matched',
    skill_match: 70,
    status: 'New',
    created_at: new Date().toISOString()
  };
  
  const newResume = {
    id: resId,
    candidate_id: candId,
    parsed_text: 'test',
    education_json: [],
    experience_json: [],
    projects_json: [],
    certificates_json: [],
    languages_json: [],
    summary: 'Summ',
    skills_json: {},
    created_at: new Date().toISOString()
  };
  
  console.log('Inserting candidate...');
  const { error: cErr } = await supabase.from('candidates').insert([newCand]);
  if (cErr) console.log('Candidate Error:', JSON.stringify(cErr, null, 2));
  else console.log('Candidate OK');

  console.log('Inserting app...');
  const { error: aErr } = await supabase.from('applications').insert([newApp]);
  if (aErr) console.log('Application Error:', JSON.stringify(aErr, null, 2));
  else console.log('Application OK');

  console.log('Inserting resume...');
  const { error: rErr } = await supabase.from('resumes').insert([newResume]);
  if (rErr) console.log('Resume Error:', JSON.stringify(rErr, null, 2));
  else console.log('Resume OK');
}
testInsert();
