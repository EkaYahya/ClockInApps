# Panduan Migrasi Database ke Neon Serverless PostgreSQL

## Overview

Panduan ini menjelaskan langkah-langkah detail untuk migrasi database aplikasi ConnectTeam dari PostgreSQL lokal ke Neon serverless PostgreSQL menggunakan Prisma ORM.

## Prasyarat

- Node.js dan npm terinstall
- Akses ke database PostgreSQL yang ada
- Akun Neon dan database URI yang sudah disediakan
- Prisma CLI terinstall (`npm install prisma --save-dev`)

## Langkah 1: Backup Database yang Ada

Sebelum melakukan migrasi, sangat penting untuk melakukan backup database yang ada:

```bash
# Buat backup database PostgreSQL lokal
pg_dump -h localhost -U yanuar -d connectteam_db > backup_$(date +%Y%m%d_%H%M%S).sql

# Atau jika ingin backup dalam format custom
pg_dump -h localhost -U yanuar -d connectteam_db -Fc > backup_$(date +%Y%m%d_%H%M%S).dump
```

## Langkah 2: Konfigurasi Koneksi Prisma dengan Neon

### 2.1 Update File .env

Ganti DATABASE_URL di file `.env` dengan koneksi Neon:

```env
# Database Configuration - Neon PostgreSQL
DATABASE_URL="postgresql://neondb_owner:npg_O9ZIDBRLs0ou@ep-dark-cell-ad3pxt8u-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
```

### 2.2 Verifikasi Konfigurasi Prisma

Pastikan file `prisma/schema.prisma` sudah dikonfigurasi dengan benar:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

## Langkah 3: Proses Migrasi Skema Database

### 3.1 Generate Ulang Prisma Client

Setelah mengubah DATABASE_URL, generate ulang Prisma Client:

```bash
cd server
npm run db:generate
```

### 3.2 Jalankan Migrasi

Ada beberapa opsi untuk migrasi:

#### Opsi A: Jika Database Neon Masih Kosong

```bash
# Buat migrasi baru dan terapkan
npm run db:migrate

# Atau push schema langsung (untuk development)
npm run db:push
```

#### Opsi B: Jika Ingin Mempertahankan Nama Migrasi yang Ada

```bash
# Reset database di Neon
npm run db:reset

# Terapkan migrasi yang ada
npx prisma migrate deploy
```

### 3.3 Verifikasi Struktur Database

Gunakan Prisma Studio untuk memverifikasi struktur database:

```bash
npm run db:studio
```

Atau gunakan psql untuk verifikasi langsung:

```bash
psql "postgresql://neondb_owner:npg_O9ZIDBRLs0ou@ep-dark-cell-ad3pxt8u-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require" -c "\dt"
```

## Langkah 4: Penanganan Data yang Sudah Ada

### 4.1 Opsi 1: Menggunakan Prisma Seed

Jika memiliki file seed, jalankan setelah migrasi:

```bash
npm run db:seed
```

### 4.2 Opsi 2: Restore dari Backup

Jika memiliki data yang ingin dipindahkan:

```bash
# Restore dari backup SQL
psql "postgresql://neondb_owner:npg_O9ZIDBRLs0ou@ep-dark-cell-ad3pxt8u-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require" < backup_20231021_123456.sql

# Atau restore dari dump custom
pg_restore -d "postgresql://neondb_owner:npg_O9ZIDBRLs0ou@ep-dark-cell-ad3pxt8u-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require" backup_20231021_123456.dump
```

### 4.3 Opsi 3: Script Migrasi Data Kustom

Buat script kustom untuk migrasi data jika diperlukan:

```javascript
// scripts/migrateData.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function migrateData() {
  try {
    // Logika migrasi data kustom
    console.log('Data migration completed successfully');
  } catch (error) {
    console.error('Error during data migration:', error);
  } finally {
    await prisma.$disconnect();
  }
}

migrateData();
```

## Langkah 5: Testing Koneksi dan Fungsionalitas

### 5.1 Testing Koneksi Database

Buat script untuk testing koneksi:

```javascript
// scripts/testConnection.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testConnection() {
  try {
    await prisma.$connect();
    console.log('✅ Connected to Neon PostgreSQL successfully');
    
    // Test query
    const count = await prisma.user.count();
    console.log(`✅ Database query successful. Found ${count} users`);
    
  } catch (error) {
    console.error('❌ Connection failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
```

### 5.2 Testing Aplikasi

Jalankan aplikasi dan test fungsionalitas utama:

```bash
# Jalankan server
npm run dev

# Test endpoint API
curl http://localhost:5000/api/users
```

## Langkah 6: Optimasi untuk Neon

### 6.1 Connection Pooling

Neon menggunakan connection pooling. Tambahkan konfigurasi berikut di DATABASE_URL jika belum ada:

```env
DATABASE_URL="postgresql://neondb_owner:npg_O9ZIDBRLs0ou@ep-dark-cell-ad3pxt8u-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require&connection_limit=20&pool_timeout=20"
```

### 6.2 Environment Variables

Tambahkan environment variables tambahan untuk optimasi:

```env
# Prisma Configuration
PRISMA_GENERATE_DATAPROXY="true"

# Node.js Configuration
NODE_OPTIONS="--max-old-space-size=4096"
```

## Langkah 7: Monitoring dan Debugging

### 7.1 Enable Query Logging

Tambahkan konfigurasi logging di Prisma Client:

```javascript
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});
```

### 7.2 Monitoring Neon Dashboard

Monitor performa database melalui Neon dashboard:
- Metrics dan analytics
- Connection usage
- Query performance

## Troubleshooting

### Masalah Umum dan Solusi

1. **Connection Timeout**
   - Pastikan SSL mode benar
   - Periksa connection limit

2. **Migration Failed**
   - Reset database dengan `npm run db:reset`
   - Jalankan migrasi ulang

3. **Data Loss**
   - Selalu backup sebelum migrasi
   - Gunakan transaction untuk batch operations

4. **Performance Issues**
   - Optimasi query dengan Prisma query optimization
   - Gunakan indexing yang tepat

## Best Practices

1. **Backup Regular**: Schedule backup otomatis
2. **Environment Management**: Gunakan environment variables yang berbeda untuk development dan production
3. **Monitoring**: Setup monitoring untuk database performance
4. **Security**: Gunakan SSL dan connection string yang aman
5. **Testing**: Test thoroughly sebelum production deployment

## Rollback Plan

Jika perlu rollback ke database lokal:

1. Update DATABASE_URL ke database lokal
2. Restore backup database lokal
3. Generate ulang Prisma Client
4. Test aplikasi

## Referensi

- [Neon Documentation](https://neon.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)