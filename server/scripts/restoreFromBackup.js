const { PrismaClient } = require('@prisma/client');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

class DatabaseRestorer {
  constructor() {
    this.prisma = new PrismaClient({
      log: ['warn', 'error']
    });
    this.backupDir = path.join(__dirname, '../backups');
  }

  async listBackups() {
    console.log('📋 Available backups:');
    
    if (!fs.existsSync(this.backupDir)) {
      console.log('❌ No backups directory found');
      return [];
    }
    
    const files = fs.readdirSync(this.backupDir)
      .filter(file => file.endsWith('.sql'))
      .sort((a, b) => {
        const statA = fs.statSync(path.join(this.backupDir, a));
        const statB = fs.statSync(path.join(this.backupDir, b));
        return statB.mtime - statA.mtime;
      });
    
    if (files.length === 0) {
      console.log('❌ No backup files found');
      return [];
    }
    
    files.forEach((file, index) => {
      const filePath = path.join(this.backupDir, file);
      const stats = fs.statSync(filePath);
      console.log(`${index + 1}. ${file} (${stats.size} bytes, ${stats.mtime.toLocaleString()})`);
    });
    
    return files;
  }

  async resetDatabase() {
    console.log('🔄 Resetting database...');
    
    try {
      // Drop all tables
      await this.prisma.$executeRaw`DROP SCHEMA public CASCADE`;
      await this.prisma.$executeRaw`CREATE SCHEMA public`;
      
      // Reapply migrations
      console.log('🔄 Reapplying database schema...');
      execSync('npx prisma migrate deploy', { stdio: 'inherit', cwd: path.join(__dirname, '..') });
      
      console.log('✅ Database reset completed');
    } catch (error) {
      console.error('❌ Database reset failed:', error.message);
      throw error;
    }
  }

  async restoreFromSQL(backupFile) {
    console.log(`🔄 Restoring from ${backupFile}...`);
    
    const fullPath = path.join(this.backupDir, backupFile);
    
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Backup file not found: ${fullPath}`);
    }
    
    try {
      // Get database URL from environment
      const dbUrl = process.env.DATABASE_URL;
      
      // Restore using psql
      const command = `psql "${dbUrl}" < "${fullPath}"`;
      execSync(command, { stdio: 'inherit' });
      
      console.log('✅ Restore completed successfully');
    } catch (error) {
      console.error('❌ Restore failed:', error.message);
      throw error;
    }
  }

  async verifyRestore() {
    console.log('🔍 Verifying restore...');
    
    const models = [
      'user', 'company', 'team', 'teamMember', 'shift', 
      'shiftAssignment', 'timeEntry', 'task', 'taskAssignment',
      'taskComment', 'chat', 'chatMember', 'message', 
      'notification', 'knowledge', 'knowledgeComment'
    ];
    
    const results = {};
    
    for (const model of models) {
      try {
        const count = await this.prisma[model].count();
        results[model] = count;
        console.log(`✅ ${model}: ${count} records`);
      } catch (error) {
        console.warn(`⚠️  Could not verify ${model}: ${error.message}`);
        results[model] = { error: error.message };
      }
    }
    
    return results;
  }

  async disconnect() {
    await this.prisma.$disconnect();
  }
}

async function main() {
  const restorer = new DatabaseRestorer();
  
  try {
    console.log('🎯 Database Restore Tool\n');
    
    // List available backups
    const backups = await restorer.listBackups();
    
    if (backups.length === 0) {
      console.log('❌ No backups available for restore');
      process.exit(1);
    }
    
    // Ask user to select backup
    const backupIndex = process.argv[2] ? parseInt(process.argv[2]) - 1 : 0;
    
    if (backupIndex < 0 || backupIndex >= backups.length) {
      console.log('❌ Invalid backup selection');
      process.exit(1);
    }
    
    const selectedBackup = backups[backupIndex];
    console.log(`\n📦 Selected backup: ${selectedBackup}`);
    
    // Confirm restore
    const confirm = process.argv.includes('--confirm') || 
                    process.argv.includes('-y');
    
    if (!confirm) {
      console.log('\n⚠️  This will replace all current data in the database!');
      console.log('To confirm, run with --confirm or -y flag');
      process.exit(0);
    }
    
    // Step 1: Reset database
    await restorer.resetDatabase();
    console.log('');
    
    // Step 2: Restore from backup
    await restorer.restoreFromSQL(selectedBackup);
    console.log('');
    
    // Step 3: Verify restore
    const results = await restorer.verifyRestore();
    console.log('');
    
    console.log('🎉 Restore process completed successfully!');
    
  } catch (error) {
    console.error('\n💥 Restore failed:', error.message);
    process.exit(1);
  } finally {
    await restorer.disconnect();
  }
}

// Show usage if called with help
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Database Restore Tool');
  console.log('');
  console.log('Usage:');
  console.log('  node restoreFromBackup.js [backup_number] [--confirm]');
  console.log('');
  console.log('Options:');
  console.log('  backup_number    Number of backup to restore (default: 1 - latest)');
  console.log('  --confirm, -y    Skip confirmation prompt');
  console.log('  --help, -h       Show this help message');
  console.log('');
  console.log('Examples:');
  console.log('  node restoreFromBackup.js 1 --confirm    # Restore latest backup');
  console.log('  node restoreFromBackup.js 3 -y           # Restore 3rd backup');
  process.exit(0);
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = DatabaseRestorer;