import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const SUPABASE_URL = 'https://oqhtvyutbavguewzranx.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9xaHR2eXV0YmF2Z3Vld3pyYW54Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI3MDc4MzEsImV4cCI6MjA5ODI4MzgzMX0.B0ERJrk4fj4eVXHHXb0uxSj3ISpHA8t1gONXitKpBzA';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function testAuth() {
  const email = `testuser_${Date.now()}@example.com`;
  const password = crypto.randomBytes(16).toString('hex') + 'A!1';
  
  console.log(`Testing with email: ${email}`);
  console.log(`Password: ${password}`);
  
  console.log('\n--- 1. Testing Registration ---');
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
  });
  
  if (signUpError) {
    console.error('Registration failed:', signUpError);
    return;
  }
  
  console.log('Registration success:');
  console.log('User ID:', signUpData.user?.id);
  console.log('Session exists:', !!signUpData.session);
  console.log('Email confirmed at:', signUpData.user?.email_confirmed_at);
  console.log('Identities length:', signUpData.user?.identities?.length);
  
  console.log('\n--- 2. Testing Login ---');
  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  
  if (signInError) {
    console.error('Login failed:', signInError);
    return;
  }
  
  console.log('Login success!');
  console.log('Session access token:', signInData.session?.access_token ? 'Exists' : 'None');
}

testAuth();
