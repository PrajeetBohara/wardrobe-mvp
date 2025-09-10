// /lib/supabase.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';


// TODO: paste your values from Supabase Project Settings → API
const SUPABASE_URL = 'https://fzkzauzxfcnnywkiwacz.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ6a3phdXp4ZmNubnl3a2l3YWN6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUxNjM5MTcsImV4cCI6MjA3MDczOTkxN30.sdA8clOJvN0fXl7UUVO57UY-KRiz2V-ENfxBM9LSI5M';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
