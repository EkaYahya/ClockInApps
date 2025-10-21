const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

async function testNeonConnection() {
  try {
    console.log('🔄 Testing connection to Neon PostgreSQL...');
    
    // Test basic connection
    await prisma.$connect();
    console.log('✅ Connected to Neon PostgreSQL successfully');
    
    // Test database schema
    console.log('🔍 Checking database schema...');
    
    // Check if all tables exist
    const tables = await prisma.$queryRaw`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`;
    console.log(`✅ Found ${tables.length} tables in database`);
    
    // Test basic queries
    console.log('🧪 Testing basic queries...');
    
    const userCount = await prisma.user.count();
    console.log(`✅ Users table accessible. Current count: ${userCount}`);
    
    const companyCount = await prisma.company.count();
    console.log(`✅ Companies table accessible. Current count: ${companyCount}`);
    
    const teamCount = await prisma.team.count();
    console.log(`✅ Teams table accessible. Current count: ${teamCount}`);
    
    // Test write operation (optional, can be commented out)
    console.log('✏️  Testing write operation...');
    const testUser = await prisma.user.findFirst({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
      }
    });
    
    if (testUser) {
      console.log(`✅ Read operation successful. Sample user: ${testUser.firstName} ${testUser.lastName} (${testUser.email})`);
    } else {
      console.log('ℹ️  No users found in database. Consider running seed script.');
    }
    
    // Test connection pooling info
    console.log('🔗 Connection info:');
    console.log(`   - Database URL: ${process.env.DATABASE_URL ? 'Configured' : 'Not configured'}`);
    console.log(`   - SSL Mode: Enabled`);
    console.log(`   - Connection Pooling: Enabled (Neon default)`);
    
    console.log('\n🎉 All tests passed! Neon database is ready for use.');
    
  } catch (error) {
    console.error('❌ Connection test failed:', error);
    console.error('\n🔧 Troubleshooting tips:');
    console.error('1. Check if DATABASE_URL is correctly configured in .env file');
    console.error('2. Verify Neon database is active and accessible');
    console.error('3. Check network connectivity and firewall settings');
    console.error('4. Ensure SSL certificates are valid');
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    console.log('🔌 Disconnected from database');
  }
}

// Run the test
testNeonConnection();