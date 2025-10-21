const { PrismaClient } = require('@prisma/client');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Configuration
const LOCAL_DB_URL = "postgresql://yanuar@localhost:5432/connectteam_db";
const NEON_DB_URL = process.env.DATABASE_URL;

class DatabaseMigrator {
  constructor() {
    this.localPrisma = new PrismaClient({
      datasources: {
        db: {
          url: LOCAL_DB_URL
        }
      }
    });
    
    this.neonPrisma = new PrismaClient({
      datasources: {
        db: {
          url: NEON_DB_URL
        }
      },
      log: ['warn', 'error']
    });
    
    this.backupDir = path.join(__dirname, '../backups');
    this.timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  }

  async createBackup() {
    console.log('🔄 Creating backup of local database...');
    
    // Create backups directory if it doesn't exist
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
    
    const backupFile = path.join(this.backupDir, `backup_${this.timestamp}.sql`);
    
    try {
      // Create backup using pg_dump
      const command = `pg_dump "${LOCAL_DB_URL}" > "${backupFile}"`;
      execSync(command, { stdio: 'inherit' });
      
      console.log(`✅ Backup created: ${backupFile}`);
      return backupFile;
    } catch (error) {
      console.error('❌ Backup failed:', error.message);
      throw error;
    }
  }

  async testConnections() {
    console.log('🔍 Testing database connections...');
    
    try {
      // Test local connection
      await this.localPrisma.$connect();
      const localUserCount = await this.localPrisma.user.count();
      console.log(`✅ Local database connected. Users: ${localUserCount}`);
      
      // Test Neon connection
      await this.neonPrisma.$connect();
      console.log('✅ Neon database connected');
      
      return true;
    } catch (error) {
      console.error('❌ Connection test failed:', error.message);
      throw error;
    }
  }

  async migrateTable(modelName, localPrisma, neonPrisma) {
    console.log(`📦 Migrating ${modelName}...`);
    
    try {
      // Get all records from local database
      const records = await localPrisma[modelName].findMany({
        orderBy: { id: 'asc' }
      });
      
      if (records.length === 0) {
        console.log(`ℹ️  No records found in ${modelName}`);
        return;
      }
      
      console.log(`   Found ${records.length} records in ${modelName}`);
      
      // Prepare data for insertion (handle relation data)
      const dataToInsert = records.map(record => {
        const { id, createdAt, updatedAt, ...data } = record;
        return data;
      });
      
      // Insert in batches to avoid memory issues
      const batchSize = 100;
      for (let i = 0; i < dataToInsert.length; i += batchSize) {
        const batch = dataToInsert.slice(i, i + batchSize);
        
        // Use raw SQL for better control over IDs and timestamps
        const values = batch.map((record, index) => {
          const actualIndex = i + index;
          const originalRecord = records[actualIndex];
          
          // Build column names and values
          const columns = Object.keys(record);
          const values = Object.values(record).map(val => {
            if (val === null || val === undefined) return 'NULL';
            if (typeof val === 'string') return `'${val.replace(/'/g, "''")}'`;
            if (Array.isArray(val)) return `ARRAY[${val.map(v => `'${v}'`).join(', ')}]`;
            return val;
          });
          
          return {
            id: originalRecord.id,
            createdAt: originalRecord.createdAt,
            updatedAt: originalRecord.updatedAt,
            columns: [...columns, 'createdAt', 'updatedAt'],
            values: [...values, `'${originalRecord.createdAt.toISOString()}'`, `'${originalRecord.updatedAt.toISOString()}'`]
          };
        });
        
        // Insert each record individually to handle conflicts
        for (const value of values) {
          try {
            await neonPrisma.$executeRaw`
              INSERT INTO "${modelName.toLowerCase()}" ("id", ${value.columns.map(c => `"${c}"`).join(', ')})
              VALUES ('${value.id}', ${value.values.join(', ')})
              ON CONFLICT (id) DO NOTHING
            `;
          } catch (error) {
            console.warn(`   ⚠️  Warning inserting record ${value.id}: ${error.message}`);
          }
        }
        
        console.log(`   Processed ${Math.min(i + batchSize, dataToInsert.length)}/${dataToInsert.length} records`);
      }
      
      console.log(`✅ ${modelName} migration completed`);
      
    } catch (error) {
      console.error(`❌ Error migrating ${modelName}:`, error.message);
      throw error;
    }
  }

  async migrateAllData() {
    console.log('🚀 Starting data migration...');
    
    const models = [
      'company',
      'user',
      'team',
      'teamMember',
      'shift',
      'shiftAssignment',
      'timeEntry',
      'task',
      'taskAssignment',
      'taskComment',
      'chat',
      'chatMember',
      'message',
      'notification',
      'knowledge',
      'knowledgeComment'
    ];
    
    const results = {
      success: [],
      failed: []
    };
    
    for (const model of models) {
      try {
        await this.migrateTable(model, this.localPrisma, this.neonPrisma);
        results.success.push(model);
      } catch (error) {
        console.error(`❌ Failed to migrate ${model}:`, error.message);
        results.failed.push({ model, error: error.message });
      }
    }
    
    return results;
  }

  async verifyMigration() {
    console.log('🔍 Verifying migration results...');
    
    const models = [
      'user', 'company', 'team', 'teamMember', 'shift', 
      'shiftAssignment', 'timeEntry', 'task', 'taskAssignment',
      'taskComment', 'chat', 'chatMember', 'message', 
      'notification', 'knowledge', 'knowledgeComment'
    ];
    
    const comparison = {};
    
    for (const model of models) {
      try {
        const localCount = await this.localPrisma[model].count();
        const neonCount = await this.neonPrisma[model].count();
        
        comparison[model] = {
          local: localCount,
          neon: neonCount,
          match: localCount === neonCount
        };
        
        const status = localCount === neonCount ? '✅' : '⚠️';
        console.log(`${status} ${model}: Local=${localCount}, Neon=${neonCount}`);
        
      } catch (error) {
        console.warn(`⚠️  Could not verify ${model}: ${error.message}`);
        comparison[model] = { error: error.message };
      }
    }
    
    return comparison;
  }

  async disconnect() {
    await this.localPrisma.$disconnect();
    await this.neonPrisma.$disconnect();
  }
}

async function main() {
  const migrator = new DatabaseMigrator();
  
  try {
    console.log('🎯 Starting migration to Neon PostgreSQL\n');
    
    // Step 1: Test connections
    await migrator.testConnections();
    console.log('');
    
    // Step 2: Create backup
    const backupFile = await migrator.createBackup();
    console.log('');
    
    // Step 3: Migrate data
    const results = await migrator.migrateAllData();
    console.log('');
    
    // Step 4: Verify migration
    const verification = await migrator.verifyMigration();
    console.log('');
    
    // Summary
    console.log('📊 Migration Summary:');
    console.log(`✅ Successful: ${results.success.length} tables`);
    console.log(`❌ Failed: ${results.failed.length} tables`);
    
    if (results.failed.length > 0) {
      console.log('\n❌ Failed tables:');
      results.failed.forEach(({ model, error }) => {
        console.log(`   - ${model}: ${error}`);
      });
    }
    
    console.log(`\n💾 Backup saved to: ${backupFile}`);
    console.log('\n🎉 Migration process completed!');
    
  } catch (error) {
    console.error('\n💥 Migration failed:', error.message);
    process.exit(1);
  } finally {
    await migrator.disconnect();
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = DatabaseMigrator;