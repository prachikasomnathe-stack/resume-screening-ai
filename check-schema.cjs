const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');
const env = fs.readFileSync('.env', 'utf8').split('\n').reduce((acc, line) => {
  const [k, ...v] = line.split('=');
  if (k && v) acc[k.trim()] = v.join('=').trim().replace(/['"]/g, '');
  return acc;
}, {});

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

async function checkSchema() {
  const tables = ['candidates', 'applications', 'resumes', 'jobs', 'interviews'];
  for (const t of tables) {
    const { data, error } = await supabase.from(t).select('*').limit(1);
    console.log('TABLE', t);
    if (error) console.log('ERROR:', error);
    else if (data.length > 0) console.log('COLUMNS:', Object.keys(data[0]));
    else {
      console.log('EMPTY, CANNOT INFER COLUMNS.');
      const { error: insErr } = await supabase.from(t).insert({ __fake_col: 1 });
      console.log('INSERT ERROR:', insErr);
    }
  }
}
checkSchema();
