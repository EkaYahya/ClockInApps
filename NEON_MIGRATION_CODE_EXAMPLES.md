# Contoh Kode Implementasi Migrasi ke Neon

## 1. Database Connection dengan Optimasi Neon

### Prisma Client dengan Connection Pooling

```javascript
// lib/neonPrisma.js
const { PrismaClient } = require('@prisma/client');

class NeonPrismaClient {
  constructor() {
    this.prisma = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL
        }
      },
      log: process.env.NODE_ENV === 'development' 
        ? ['query', 'info', 'warn', 'error'] 
        : ['warn', 'error'],
      // Optimasi untuk Neon
      __internal: {
        engine: {
          // Connection timeout untuk Neon
          connectionTimeout: 10000,
          // Query timeout
          queryTimeout: 30000,
        }
      }
    });
  }

  async connect() {
    try {
      await this.prisma.$connect();
      console.log('✅ Connected to Neon PostgreSQL');
    } catch (error) {
      console.error('❌ Connection failed:', error);
      throw error;
    }
  }

  async disconnect() {
    await this.prisma.$disconnect();
  }

  // Transaction dengan retry logic untuk Neon
  async transactionWithRetry(callback, maxRetries = 3) {
    let attempt = 0;
    
    while (attempt < maxRetries) {
      try {
        return await this.prisma.$transaction(callback);
      } catch (error) {
        attempt++;
        
        if (attempt === maxRetries) {
          throw error;
        }
        
        // Exponential backoff
        const delay = Math.pow(2, attempt) * 1000;
        console.warn(`⚠️  Transaction failed, retrying in ${delay}ms... (Attempt ${attempt}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  // Batch operations untuk performance
  async batchCreate(model, data, batchSize = 100) {
    const results = [];
    
    for (let i = 0; i < data.length; i += batchSize) {
      const batch = data.slice(i, i + batchSize);
      
      try {
        const batchResult = await this.prisma[model].createMany({
          data: batch,
          skipDuplicates: true
        });
        
        results.push(batchResult);
        console.log(`✅ Batch ${Math.floor(i/batchSize) + 1}: Created ${batchResult.count} records`);
      } catch (error) {
        console.error(`❌ Batch ${Math.floor(i/batchSize) + 1} failed:`, error);
        throw error;
      }
    }
    
    return results;
  }
}

const neonPrisma = new NeonPrismaClient();
module.exports = neonPrisma;
```

## 2. Health Check untuk Neon Database

```javascript
// middleware/neonHealthCheck.js
const neonPrisma = require('../lib/neonPrisma');

class NeonHealthCheck {
  static async checkDatabase() {
    const health = {
      status: 'healthy',
      database: {
        connected: false,
        responseTime: null,
        error: null
      },
      tables: {},
      timestamp: new Date().toISOString()
    };

    try {
      const startTime = Date.now();
      
      // Test basic connection
      await neonPrisma.prisma.$queryRaw`SELECT 1`;
      
      health.database.connected = true;
      health.database.responseTime = Date.now() - startTime;
      
      // Check critical tables
      const criticalTables = ['users', 'companies', 'teams'];
      
      for (const table of criticalTables) {
        try {
          const count = await neonPrisma.prisma[table].count();
          health.tables[table] = {
            accessible: true,
            recordCount: count
          };
        } catch (error) {
          health.tables[table] = {
            accessible: false,
            error: error.message
          };
          health.status = 'degraded';
        }
      }
      
    } catch (error) {
      health.status = 'unhealthy';
      health.database.error = error.message;
    }
    
    return health;
  }

  static async healthCheckMiddleware(req, res) {
    try {
      const health = await this.checkDatabase();
      
      const statusCode = health.status === 'healthy' ? 200 : 
                        health.status === 'degraded' ? 200 : 503;
      
      res.status(statusCode).json(health);
    } catch (error) {
      res.status(503).json({
        status: 'unhealthy',
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }
}

module.exports = NeonHealthCheck;
```

## 3. Error Handling Khusus Neon

```javascript
// middleware/neonErrorHandler.js
class NeonErrorHandler {
  static isConnectionError(error) {
    const connectionErrors = [
      'connection timeout',
      'connection refused',
      'too many connections',
      'connection reset',
      'ECONNRESET',
      'ETIMEDOUT'
    ];
    
    return connectionErrors.some(err => 
      error.message.toLowerCase().includes(err)
    );
  }

  static isRetryableError(error) {
    const retryableErrors = [
      'deadlock',
      'serialization failure',
      'could not serialize access',
      'connection limit exceeded',
      'pool timeout'
    ];
    
    return retryableErrors.some(err => 
      error.message.toLowerCase().includes(err)
    );
  }

  static async handleNeonError(error, req, res, next) {
    console.error('Neon Database Error:', error);
    
    // Connection errors
    if (this.isConnectionError(error)) {
      return res.status(503).json({
        error: 'Database connection error',
        message: 'Unable to connect to database. Please try again later.',
        retryable: true
      });
    }
    
    // Retryable errors
    if (this.isRetryableError(error)) {
      return res.status(503).json({
        error: 'Temporary database error',
        message: 'Database is temporarily unavailable. Please retry the request.',
        retryable: true
      });
    }
    
    // Prisma validation errors
    if (error.code === 'P2002') {
      return res.status(409).json({
        error: 'Duplicate entry',
        message: 'A record with this value already exists.',
        field: error.meta?.target
      });
    }
    
    if (error.code === 'P2025') {
      return res.status(404).json({
        error: 'Record not found',
        message: 'The requested record was not found.'
      });
    }
    
    // Default error
    return res.status(500).json({
      error: 'Internal server error',
      message: 'An unexpected error occurred.',
      ...(process.env.NODE_ENV === 'development' && { details: error.message })
    });
  }
}

module.exports = NeonErrorHandler;
```

## 4. Migration Script dengan Progress Tracking

```javascript
// scripts/neonMigrationWithProgress.js
const neonPrisma = require('../lib/neonPrisma');
const { EventEmitter } = require('events');

class MigrationProgress extends EventEmitter {
  constructor() {
    super();
    this.totalRecords = 0;
    this.processedRecords = 0;
    this.currentTable = '';
  }

  updateProgress(table, processed, total) {
    this.currentTable = table;
    this.processedRecords += processed;
    this.totalRecords += total;
    
    const percentage = Math.round((this.processedRecords / this.totalRecords) * 100);
    
    this.emit('progress', {
      table,
      processed,
      total,
      overallProcessed: this.processedRecords,
      overallTotal: this.totalRecords,
      percentage
    });
  }
}

async function migrateWithProgress() {
  const progress = new MigrationProgress();
  
  progress.on('progress', (data) => {
    console.log(`📊 Progress: ${data.table} - ${data.processed}/${data.total} (${data.percentage}%)`);
  });
  
  const tables = [
    { name: 'company', model: neonPrisma.prisma.company },
    { name: 'user', model: neonPrisma.prisma.user },
    { name: 'team', model: neonPrisma.prisma.team },
    // ... tambahkan tabel lainnya
  ];
  
  for (const table of tables) {
    const records = await table.model.findMany();
    progress.updateProgress(table.name, records.length, records.length);
    
    // Proses migrasi untuk tabel ini
    await processTable(table.name, records);
  }
}

module.exports = { MigrationProgress, migrateWithProgress };
```

## 5. Performance Monitoring untuk Neon

```javascript
// lib/neonMonitor.js
class NeonMonitor {
  constructor() {
    this.metrics = {
      queryCount: 0,
      totalQueryTime: 0,
      errorCount: 0,
      connectionCount: 0
    };
  }

  // Middleware untuk monitoring query performance
  queryMiddleware() {
    return async (params, next) => {
      const startTime = Date.now();
      this.metrics.queryCount++;
      
      try {
        const result = await next(params);
        const queryTime = Date.now() - startTime;
        this.metrics.totalQueryTime += queryTime;
        
        // Log slow queries
        if (queryTime > 1000) {
          console.warn(`🐌 Slow query (${queryTime}ms):`, params.model, params.action);
        }
        
        return result;
      } catch (error) {
        this.metrics.errorCount++;
        throw error;
      }
    };
  }

  // Get performance metrics
  getMetrics() {
    const avgQueryTime = this.metrics.queryCount > 0 
      ? this.metrics.totalQueryTime / this.metrics.queryCount 
      : 0;
    
    return {
      ...this.metrics,
      averageQueryTime: avgQueryTime,
      errorRate: this.metrics.queryCount > 0 
        ? (this.metrics.errorCount / this.metrics.queryCount) * 100 
        : 0
    };
  }

  // Reset metrics
  resetMetrics() {
    this.metrics = {
      queryCount: 0,
      totalQueryTime: 0,
      errorCount: 0,
      connectionCount: 0
    };
  }
}

// Usage dengan Prisma
const monitor = new NeonMonitor();

const prismaWithMonitoring = new PrismaClient({
  log: [
    { level: 'query', emit: 'event' },
    { level: 'error', emit: 'event' },
    { level: 'info', emit: 'event' },
    { level: 'warn', emit: 'event' }
  ]
});

prismaWithMonitoring.$on('query', monitor.queryMiddleware());

module.exports = { NeonMonitor, prismaWithMonitoring };
```

## 6. Environment Configuration Management

```javascript
// config/neonConfig.js
const { z } = require('zod');

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PRISMA_GENERATE_DATAPROXY: z.coerce.boolean().default(true),
  NODE_OPTIONS: z.string().default('--max-old-space-size=4096'),
  DATABASE_POOL_TIMEOUT: z.coerce.number().default(20),
  DATABASE_CONNECTION_LIMIT: z.coerce.number().default(20),
  ENABLE_QUERY_LOGGING: z.coerce.boolean().default(false)
});

function validateEnv() {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    console.error('❌ Invalid environment variables:', error.errors);
    process.exit(1);
  }
}

const neonConfig = validateEnv();

module.exports = neonConfig;
```

## 7. Usage Examples

### Menggunakan Neon Prisma Client

```javascript
// routes/users.js
const neonPrisma = require('../lib/neonPrisma');
const NeonErrorHandler = require('../middleware/neonErrorHandler');

// Get all users dengan error handling
router.get('/users', async (req, res) => {
  try {
    const users = await neonPrisma.prisma.user.findMany({
      include: {
        teamMemberships: {
          include: {
            team: true
          }
        }
      }
    });
    
    res.json(users);
  } catch (error) {
    NeonErrorHandler.handleNeonError(error, req, res);
  }
});

// Create user dengan transaction
router.post('/users', async (req, res) => {
  try {
    const result = await neonPrisma.transactionWithRetry(async (tx) => {
      const user = await tx.user.create({
        data: req.body
      });
      
      // Additional operations in same transaction
      if (req.body.teamId) {
        await tx.teamMember.create({
          data: {
            userId: user.id,
            teamId: req.body.teamId
          }
        });
      }
      
      return user;
    });
    
    res.status(201).json(result);
  } catch (error) {
    NeonErrorHandler.handleNeonError(error, req, res);
  }
});
```

### Batch Operations

```javascript
// scripts/seedData.js
const neonPrisma = require('../lib/neonPrisma');

async function seedUsers() {
  const users = [
    { email: 'user1@example.com', firstName: 'John', lastName: 'Doe' },
    { email: 'user2@example.com', firstName: 'Jane', lastName: 'Smith' },
    // ... more users
  ];
  
  try {
    const result = await neonPrisma.batchCreate('user', users);
    console.log('✅ Users seeded successfully:', result);
  } catch (error) {
    console.error('❌ Failed to seed users:', error);
  }
}
```

## 8. Testing dengan Neon

```javascript
// tests/neonConnection.test.js
const neonPrisma = require('../lib/neonPrisma');
const NeonHealthCheck = require('../middleware/neonHealthCheck');

describe('Neon Database Tests', () => {
  beforeAll(async () => {
    await neonPrisma.connect();
  });

  afterAll(async () => {
    await neonPrisma.disconnect();
  });

  test('should connect to Neon database', async () => {
    const health = await NeonHealthCheck.checkDatabase();
    expect(health.database.connected).toBe(true);
  });

  test('should perform basic CRUD operations', async () => {
    // Create
    const user = await neonPrisma.prisma.user.create({
      data: {
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        password: 'hashedpassword'
      }
    });
    expect(user).toBeDefined();

    // Read
    const found = await neonPrisma.prisma.user.findUnique({
      where: { id: user.id }
    });
    expect(found.email).toBe('test@example.com');

    // Update
    const updated = await neonPrisma.prisma.user.update({
      where: { id: user.id },
      data: { firstName: 'Updated' }
    });
    expect(updated.firstName).toBe('Updated');

    // Delete
    await neonPrisma.prisma.user.delete({
      where: { id: user.id }
    });
  });
});
```

Contoh-contoh kode ini dapat digunakan sebagai referensi untuk implementasi migrasi database ke Neon dengan Prisma ORM.