/**
 * Test Supabase REST API directly with service role key
 * Run: node scripts/test-rest.js
 */

import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, '..', '.env.local') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function testRest() {
  console.log('🧪 Testing Supabase REST API directly\n');
  console.log(`URL: ${SUPABASE_URL}`);
  console.log(`Key: ${SERVICE_ROLE_KEY?.substring(0, 20)}...\n`);

  const headers = {
    'apikey': SERVICE_ROLE_KEY,
    'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
    'Content-Type': 'application/json',
  };

  // Test 1: Check registrations table
  console.log('--- Test 1: registrations table ---');
  try {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/registrations?select=booking_code&limit=1`, { headers });
    console.log(`Status: ${resp.status}`);
    if (resp.ok) {
      const data = await resp.json();
      console.log(`✅ Success: ${data.length} row(s)`);
    } else {
      const text = await resp.text();
      console.log(`❌ Error: ${text}`);
    }
  } catch (e) {
    console.log(`❌ Exception: ${e.message}`);
  }

  // Test 2: Check gps_tracks table
  console.log('\n--- Test 2: gps_tracks table ---');
  try {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/gps_tracks?select=id&limit=1`, { headers });
    console.log(`Status: ${resp.status}`);
    if (resp.ok) {
      console.log('✅ Table exists');
    } else {
      const text = await resp.text();
      console.log(`❌ Error: ${text}`);
    }
  } catch (e) {
    console.log(`❌ Exception: ${e.message}`);
  }

  // Test 3: Check sos_alerts table
  console.log('\n--- Test 3: sos_alerts table ---');
  try {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/sos_alerts?select=id&limit=1`, { headers });
    console.log(`Status: ${resp.status}`);
    if (resp.ok) {
      console.log('✅ Table exists');
    } else {
      const text = await resp.text();
      console.log(`❌ Error: ${text}`);
    }
  } catch (e) {
    console.log(`❌ Exception: ${e.message}`);
  }

  // Test 4: Check columns in registrations
  console.log('\n--- Test 4: registrations columns ---');
  try {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/registrations?select=checked_in_at,checked_out_at,last_known_lat,last_known_lng,last_location_at&limit=1`, { headers });
    console.log(`Status: ${resp.status}`);
    if (resp.ok) {
      console.log('✅ Migration columns exist');
    } else {
      const text = await resp.text();
      console.log(`❌ Error: ${text}`);
    }
  } catch (e) {
    console.log(`❌ Exception: ${e.message}`);
  }
}

testRest();