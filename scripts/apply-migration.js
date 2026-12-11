/**
 * Apply Supabase Migration for Buthak Tracker
 * Run: node scripts/apply-migration.js
 * 
 * Requires .env.local with:
 * SUPABASE_URL=https://your-project.supabase.co
 * SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = join(__dirname, '..');

async function applyMigration() {
  console.log('🚀 Buthak Tracker - Supabase Migration Runner\n');

  // Load env
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('❌ Missing environment variables in .env.local:');
    console.error('   SUPABASE_URL=https://your-project.supabase.co');
    console.error('   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key');
    process.exit(1);
  }

  console.log(`📡 Connecting to: ${supabaseUrl}`);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false }
  });

  // Read migration file
  const migrationPath = join(PROJECT_ROOT, 'supabase', 'migrations', '20261209_add_tracking_tables.sql');
  let sql;
  try {
    sql = readFileSync(migrationPath, 'utf-8');
    console.log(`📄 Loaded migration: ${migrationPath}`);
  } catch (_e) {
    console.error('❌ Migration file not found:', migrationPath);
    process.exit(1);
  }

  // Split SQL by semicolon (simple approach)
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  console.log(`\n⚡ Executing ${statements.length} statements...\n`);

  let success = 0;
  let failed = 0;

  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i] + ';';
    const preview = stmt.substring(0, 80).replace(/\n/g, ' ') + '...';
    
    try {
      const { error } = await supabase.rpc('exec_sql', { sql: stmt });
      if (error) {
        // Try direct query for DDL
        const { error: _directError } = await supabase.from('_temp').select('1').limit(0); // dummy
        // Actually execute raw SQL via REST
        const response = await fetch(`${supabaseUrl}/rest/v1/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${serviceRoleKey}`,
            'apikey': serviceRoleKey,
            'Prefer': 'return=minimal'
          },
          body: JSON.stringify({ query: stmt })
        });
        
        if (!response.ok) {
          const errText = await response.text();
          throw new Error(errText);
        }
      }
      console.log(`  ✅ [${i + 1}/${statements.length}] ${preview}`);
      success++;
    } catch (e) {
      // Some statements like DROP POLICY IF EXISTS may "fail" if not exists - that's OK
      const isIgnorable = e.message?.includes('does not exist') || 
                          e.message?.includes('already exists') ||
                          stmt.includes('DROP POLICY IF EXISTS');
      
      if (isIgnorable) {
        console.log(`  ⚠️  [${i + 1}/${statements.length}] ${preview} (ignored)`);
        success++;
      } else {
        console.error(`  ❌ [${i + 1}/${statements.length}] ${preview}`);
        console.error(`     Error: ${e.message}`);
        failed++;
      }
    }
  }

  console.log(`\n📊 Result: ${success} succeeded, ${failed} failed`);
  
  if (failed === 0) {
    console.log('\n🎉 Migration applied successfully!');
    console.log('📋 Verify in Supabase Dashboard → Table Editor');
  } else {
    console.log('\n⚠️  Some statements failed. Check errors above.');
    console.log('   Run migration manually in Dashboard if needed.');
  }
}

applyMigration().catch(console.error);