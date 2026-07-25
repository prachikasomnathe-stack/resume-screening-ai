import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const SUPABASE_URL = 'https://oqhtvyutbavguewzranx.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9xaHR2eXV0YmF2Z3Vld3pyYW54Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3MDc4MzEsImV4cCI6MjA5ODI4MzgzMX0.B0ERJrk4fj4eVXHHXb0uxSj3ISpHA8t1gONXitKpBzA';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function testDuplicateAuth() {
  const email = `testuser_${Date.now()}@example.com`;
  const passwordA = crypto.randomBytes(16).toString('hex') + 'A!1';
  const passwordB = crypto.randomBytes(16).toString('hex') + 'B!2';
  
  console.log(`Email: ${email}`);
  
  console.log('\n--- 1. First Registration (passwordA) ---');
  let res = await supabase.auth.signUp({ email, password: passwordA });
  console.log('Session exists:', !!res.data.session);
  
  console.log('\n--- 2. Second Registration (passwordB) ---');
  res = await supabase.auth.signUp({ email, password: passwordB });
  console.log('Session exists:', !!res.data.session);
  console.log('User returned:', !!res.data.user);
  
  console.log('\n--- 3. Login with passwordB (should fail) ---');
  let loginRes = await supabase.auth.signInWithPassword({ email, password: passwordB });
  console.log('Login error:', loginRes.error?.message);
}

testDuplicateAuth();
