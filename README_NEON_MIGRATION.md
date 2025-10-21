# Migrasi Database ke Neon Serverless PostgreSQL

## Overview

Dokumen ini menyediakan panduan lengkap untuk migrasi database aplikasi ConnectTeam dari PostgreSQL lokal ke Neon serverless PostgreSQL menggunakan Prisma ORM.

## 🚀 Quick Start

### 1. Update Database Configuration

```bash
# Copy template environment
cp server/.env.neon-example server/.env

# Edit file .env dengan Neon DATABASE_URL
DATABASE_URL="postgresql://neondb_owner:npg_O9ZIDBRLs0ou@ep-dark-cell-ad3pxt8u-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
```

### 2. Test Koneksi Database

```bash
cd server
npm run neon:test
```

### 3. Setup Lengkap (Generate + Migrate + Test)

```bash
npm run neon:setup
```

## 📁 File yang Telah Dibuat

### Dokumentasi
- [`NEON_MIGRATION_GUIDE.md`](NEON_MIGRATION_GUIDE.md) - Panduan migrasi lengkap
- [`NEON_MIGRATION_CHECKLIST.md`](NEON_MIGRATION_CHECKLIST.md) - Checklist migrasi
- [`NEON_MIGRATION_CODE_EXAMPLES.md`](NEON_MIGRATION_CODE_EXAMPLES.md) - Contoh implementasi kode

### Script Migrasi
- [`server/scripts/testNeonConnection.js`](server/scripts/testNeonConnection.js) - Testing koneksi Neon
- [`server/scripts/migrateToNeon.js`](server/scripts/migrateToNeon.js) - Migrasi data ke Neon
- [`server/scripts/restoreFromBackup.js`](server/scripts/restoreFromBackup.js) - Restore dari backup

### Konfigurasi
- [`server/.env.neon-example`](server/.env.neon-example) - Template environment untuk Neon
- [`server/package.json`](server/package.json) - Updated dengan script migrasi

## 🛠️ NPM Scripts Baru

```json
{
  "neon:test": "node scripts/testNeonConnection.js",
  "neon:migrate": "node scripts/migrateToNeon.js", 
  "neon:restore": "node scripts/restoreFromBackup.js",
  "neon:backup": "pg_dump \"$DATABASE_URL\" > backups/backup_$(date +%Y%m%d_%H%M%S).sql",
  "neon:setup": "npm run db:generate && npm run db:migrate && npm run neon:test"
}
```

## 📋 Langkah-Langkah Migrasi

### 1. Preparation
```bash
# Backup database lokal
pg_dump -h localhost -U yanuar -d connectteam_db > backup_$(date +%Y%m%d_%H%M%S).sql

# Update .env dengan Neon DATABASE_URL
# Copy dari server/.env.neon-example
```

### 2. Schema Migration
```bash
# Generate Prisma Client
npm run db:generate

# Migrate schema ke Neon
npm run db:migrate
```

### 3. Data Migration (Opsional)
```bash
# Test koneksi kedua database
npm run neon:test

# Migrasi data dari lokal ke Neon
npm run neon:migrate
```

### 4. Verification
```bash
# Test koneksi Neon
npm run neon:test

# Verifikasi dengan Prisma Studio
npm run db:studio

# Test aplikasi
npm run dev
```

## 🔧 Konfigurasi Neon

### Connection String Format
```
postgresql://neondb_owner:npg_O9ZIDBRLs0ou@ep-dark-cell-ad3pxt8u-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

### Environment Variables
```env
# Database Configuration
DATABASE_URL="postgresql://neondb_owner:npg_O9ZIDBRLs0ou@ep-dark-cell-ad3pxt8u-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

# Neon Specific Configuration
PRISMA_GENERATE_DATAPROXY="true"
NODE_OPTIONS="--max-old-space-size=4096"
```

## 🚨 Important Notes

### Security
- Gunakan SSL connection (`sslmode=require`)
- Simpan connection string dengan aman
- Jangan commit `.env` file ke version control

### Performance
- Neon menggunakan connection pooling otomatis
- Monitor query performance untuk optimasi
- Gunakan batch operations untuk data besar

### Backup & Recovery
- Selalu backup sebelum migrasi
- Test restore procedure
- Simpan backup di lokasi yang aman

## 🐛 Troubleshooting

### Common Issues

1. **Connection Timeout**
   ```bash
   # Check koneksi dengan psql
   psql "postgresql://neondb_owner:npg_O9ZIDBRLs0ou@ep-dark-cell-ad3pxt8u-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
   ```

2. **Migration Failed**
   ```bash
   # Reset dan migrate ulang
   npm run db:reset
   npm run db:migrate
   ```

3. **Data Migration Issues**
   ```bash
   # Test koneksi dulu
   npm run neon:test
   
   # Jalankan migrasi dengan logging
   DEBUG=* npm run neon:migrate
   ```

### Error Codes

- `P2002` - Unique constraint violation
- `P2025` - Record not found
- `ECONNRESET` - Connection reset by server
- `ETIMEDOUT` - Connection timeout

## 📊 Monitoring

### Health Check Endpoint
```javascript
// Tambahkan di server/index.js
app.get('/health', require('./middleware/neonHealthCheck').healthCheckMiddleware);
```

### Performance Monitoring
```javascript
// Gunakan NeonMonitor class
const { NeonMonitor } = require('./lib/neonMonitor');
const monitor = new NeonMonitor();
```

## 🔄 Rollback Plan

### 1. Restore Local Database
```bash
# Restore dari backup
psql "postgresql://yanuar@localhost:5432/connectteam_db" < backup_20231021_123456.sql

# Update .env ke local DATABASE_URL
DATABASE_URL="postgresql://yanuar@localhost:5432/connectteam_db"

# Generate Prisma Client
npm run db:generate
```

### 2. Restore Neon Database
```bash
# Restore dari backup Neon
npm run neon:restore --confirm
```

## 📚 Referensi

- [Neon Documentation](https://neon.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## 🆘 Support

### Neon Support
- Documentation: https://neon.com/docs
- Status Page: https://status.neon.tech

### Internal Resources
- Migration Guide: [`NEON_MIGRATION_GUIDE.md`](NEON_MIGRATION_GUIDE.md)
- Checklist: [`NEON_MIGRATION_CHECKLIST.md`](NEON_MIGRATION_CHECKLIST.md)
- Code Examples: [`NEON_MIGRATION_CODE_EXAMPLES.md`](NEON_MIGRATION_CODE_EXAMPLES.md)

---

## 🎯 Next Steps

1. **Review Documentation** - Baca semua dokumentasi yang tersedia
2. **Test Environment** - Setup dan test di development environment
3. **Backup Strategy** - Implementasi backup otomatis
4. **Monitoring Setup** - Setup monitoring dan alerting
5. **Team Training** - Training tim untuk prosedur baru

---

*Last Updated: 21 Oktober 2025*