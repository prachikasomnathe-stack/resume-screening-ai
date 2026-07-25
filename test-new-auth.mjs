import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://bgiyubdciihsxrlqhurq.supabase.co';
const SUPABASE_KEY = 'sb_publishable__HWc3uGIp4ts3uhQrOUJbw_MxFGAwH3';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function testAuth() {
  const email = `testuser_${Date.now()}@example.com`;
  const password = 'TestPassword123!';
  
  console.log(`Testing Registration with: ${email}`);
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  
  if (error) {
    console.error('Registration failed:', error.message, error.name, error.status);
    return;
  }
  console.log('Registration success:', !!data.user);
}

testAuth();
