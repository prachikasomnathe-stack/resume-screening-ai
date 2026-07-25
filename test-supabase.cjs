const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');
const env = fs.readFileSync('.env', 'utf8').split('\n').reduce((acc, line) => {
  const [k, ...v] = line.split('=');
  if (k && v) acc[k.trim()] = v.join('=').trim().replace(/['"]/g, '');
  return acc;
}, {});
const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

async function testSupabase() {
  const testEmail = 'testuser' + Date.now() + '@example.com';
  console.log('Signing up with', testEmail);
  const { data: authData, error: authErr } = await supabase.auth.signUp({
    email: testEmail,
    password: 'Password123!',
    options: { data: { full_name: 'Test User', role: 'Recruiter' } }
  });
  if (authErr) {
    console.log('Signup failed:', authErr.message);
    return;
  }
  
  console.log('Logged in as:', authData.user?.email);

  console.log('\n--- TESTING GET ---');
  const { data, error: getErr } = await supabase.from('candidates').select('*');
  console.log('GET candidates:', getErr ? getErr : `Got ${data.length} rows`);

  console.log('\n--- TESTING INSERT ---');
  const candId = `cand-${Date.now()}`;
  const appId = `app-${Date.now()}`;
  const resId = `res-${Date.now()}`;
  
  const newCand = {
    id: candId,
    name: 'Test Candidate',
    email: 'test@example.com',
    phone: '1234567890',
    education: 'Test University',
    experience_years: 5,
    summary: 'Test summary',
    resume_url: '',
    created_at: new Date().toISOString()
  };
  
  const newApp = {
    id: appId,
    candidate_id: candId,
    job_id: 'job-1234',
    ats_score: 80,
    suitability_rating: 'Hire',
    experience_match: 'Strong',
    education_match: 'Matched',
    skill_match: 80,
    status: 'New',
    created_at: new Date().toISOString()
  };
  
  const newResume = {
    id: resId,
    candidate_id: candId,
    parsed_text: 'Test resume text',
    education_json: [],
    experience_json: [],
    projects_json: [],
    certificates_json: [],
    languages_json: [],
    summary: 'Test summary',
    skills_json: { matched: [], missing: [], extra: [], strengths: [], weaknesses: [], interview_questions: [] },
    created_at: new Date().toISOString()
  };

  // First create a job so FK constraint passes
  await supabase.from('jobs').insert([{ id: 'job-1234', title: 'Test Job', department: 'IT', status: 'Active' }]);
  
  console.log('Inserting candidate...');
  const { error: cErr } = await supabase.from('candidates').insert([newCand]);
  if (cErr) {
    console.log('Candidate Insert Error:', JSON.stringify(cErr, null, 2));
    return;
  }
  console.log('Candidate Insert OK');

  console.log('Inserting application...');
  const { error: aErr } = await supabase.from('applications').insert([newApp]);
  if (aErr) {
    console.log('Application Insert Error:', JSON.stringify(aErr, null, 2));
    return;
  }
  console.log('Application Insert OK');

  console.log('Inserting resume...');
  const { error: rErr } = await supabase.from('resumes').insert([newResume]);
  if (rErr) {
    console.log('Resume Insert Error:', JSON.stringify(rErr, null, 2));
    return;
  }
  console.log('Resume Insert OK');
}
testSupabase();
