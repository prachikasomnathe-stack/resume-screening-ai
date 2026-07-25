const fs = require('fs');
const env = fs.readFileSync('.env', 'utf8').split('\n').reduce((acc, line) => {
  const [k, ...v] = line.split('=');
  if (k && v) acc[k.trim()] = v.join('=').trim().replace(/['"]/g, '');
  return acc;
}, {});

fetch(env.VITE_SUPABASE_URL + '/rest/v1/', {
  headers: {
    'apikey': env.VITE_SUPABASE_ANON_KEY
  }
}).then(res => res.json()).then(data => {
  fs.writeFileSync('schema.json', JSON.stringify(data, null, 2));
  console.log('Schema saved to schema.json');
});
