const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

let supabase = null;
if (supabaseUrl && supabaseKey) {
  supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
    db: { schema: 'public' }
  });
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.log('Using service_role key (bypasses RLS)');
  }
  console.log('Supabase connected');
} else {
  console.log('No Supabase credentials - running with local DB only');
}

module.exports = supabase;