/**
 * Verify Supabase Connection for Buthak Tracker
 * Run: node scripts/verify-supabase.js
 * 
 * Requires .env.local with:
 * SUPABASE_URL=https://your-project.supabase.co
 * SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
 */

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, '..', '.env.local') });

async function verifyConnection() {
  console.log('🔍 Buthak Tracker - Supabase Connection Verify\n');

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('❌ Missing environment variables in .env.local:');
    console.error('   SUPABASE_URL=https://your-project.supabase.co');
    console.error('   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key');
    process.exit(1);
  }

  console.log(`📡 Connecting to: ${supabaseUrl}\n`);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${serviceRoleKey}` } }
  });

  // Test 1: Basic connection
  try {
    const { data, error } = await supabase
      .from('registrations')
      .select('booking_code')
      .limit(1);
    
    if (error) throw error;
    console.log('✅ Connection OK');
    console.log(`   Table 'registrations' accessible (${data?.length ?? 0} rows sample)`);
  } catch (e) {
    console.error('❌ Connection failed:', e.message);
    process.exit(1);
  }

  // Test 2: Check if migration tables exist
  const tables = ['gps_tracks', 'sos_alerts'];
  for (const table of tables) {
    try {
      const { error } = await supabase.from(table).select('id').limit(1);
      if (error && error.code === 'PGRST205') {
        console.log(`⚠️  Table '${table}' NOT EXISTS (migration needed)`);
      } else if (error) {
        console.log(`❌ Table '${table}' error:`, error.message);
      } else {
        console.log(`✅ Table '${table}' EXISTS`);
      }
    } catch (e) {
      console.log(`⚠️  Table '${table}' check failed:`, e.message);
    }
  }

  // Test 3: Check registrations columns
  try {
    const { error } = await supabase
      .from('registrations')
      .select('checked_in_at, checked_out_at, last_known_lat, last_known_lng, last_location_at')
      .limit(1);
    
    if (error) {
      console.log(`⚠️  Registrations missing migration columns (need migration)`);
    } else {
      console.log(`✅ Registrations has migration columns`);
    }
  } catch (_e) {
    console.log(`⚠️  Column check failed`);
  }

  console.log('\n📋 NEXT STEP:');
  console.log('   1. Open Supabase Dashboard → SQL Editor');
  console.log('   2. Copy-paste content of: supabase/migrations/20261209_add_tracking_tables.sql');
  console.log('   3. Click "Run" (▶️)');
  console.log('   4. Re-run this script to verify: node scripts/verify-supabase.js\n');
}

verifyConnection().catch(console.error);