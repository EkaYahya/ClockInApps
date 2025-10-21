# Checklist Migrasi Database ke Neon

## 📋 Pre-Migration Checklist

### Backup & Preparation
- [ ] Backup database PostgreSQL lokal
  ```bash
  pg_dump -h localhost -U yanuar -d connectteam_db > backup_$(date +%Y%m%d_%H%M%S).sql
  ```
- [ ] Simpan backup di lokasi yang aman
- [ ] Pastikan aplikasi dalam keadaan stabil
- [ ] Dokumentasikan versi database yang sedang digunakan

### Environment Setup
- [ ] Install tools yang diperlukan
  - [ ] PostgreSQL client tools (psql, pg_dump)
  - [ ] Node.js dan npm
  - [ ] Prisma CLI
- [ ] Pastikan koneksi internet stabil
- [ ] Siapkan Neon database URI

## 🔧 Configuration Checklist

### Database Configuration
- [ ] Update file `.env` dengan Neon DATABASE_URL
  ```env
  DATABASE_URL="postgresql://neondb_owner:npg_O9ZIDBRLs0ou@ep-dark-cell-ad3pxt8u-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
  ```
- [ ] Verifikasi format connection string
- [ ] Test koneksi database Neon

### Prisma Configuration
- [ ] Verifikasi `prisma/schema.prisma` sudah benar
- [ ] Generate ulang Prisma Client
  ```bash
  npm run db:generate
  ```
- [ ] Pastikan semua dependencies terinstall

## 🚀 Migration Checklist

### Schema Migration
- [ ] Jalankan migrasi schema ke Neon
  ```bash
  npm run db:migrate
  ```
- [ ] Verifikasi semua tabel terbuat dengan benar
- [ ] Check constraints dan indexes
- [ ] Verifikasi enums dan types

### Data Migration
- [ ] Test koneksi ke database lokal dan Neon
  ```bash
  npm run neon:test
  ```
- [ ] Jalankan migrasi data
  ```bash
  npm run neon:migrate
  ```
- [ ] Monitor proses migrasi (jangan interrupt)
- [ ] Verifikasi jumlah data di setiap tabel

## ✅ Post-Migration Checklist

### Verification
- [ ] Test koneksi database Neon
  ```bash
  npm run neon:test
  ```
- [ ] Verifikasi struktur database
  ```bash
  npm run db:studio
  ```
- [ ] Check integritas data
- [ ] Verify foreign key constraints
- [ ] Test queries kompleks

### Application Testing
- [ ] Jalankan aplikasi dengan database Neon
  ```bash
  npm run dev
  ```
- [ ] Test authentication dan authorization
- [ ] Test CRUD operations
- [ ] Test real-time features (Socket.io)
- [ ] Test file uploads
- [ ] Test email notifications

### Performance Testing
- [ ] Monitor response times
- [ ] Check connection pooling
- [ ] Test dengan multiple concurrent users
- [ ] Monitor memory usage

## 🔍 Troubleshooting Checklist

### Common Issues
- [ ] Connection timeout
  - [ ] Check SSL configuration
  - [ ] Verify network connectivity
  - [ ] Check firewall settings
- [ ] Migration failures
  - [ ] Check log files
  - [ ] Verify schema compatibility
  - [ ] Check data types
- [ ] Performance issues
  - [ ] Check query optimization
  - [ ] Monitor connection limits
  - [ ] Review indexing strategy

### Rollback Plan
- [ ] Backup database Neon (jika perlu)
- [ ] Prepare rollback script
- [ ] Document rollback procedure
- [ ] Test rollback process

## 📊 Monitoring Checklist

### Post-Migration Monitoring
- [ ] Setup monitoring dashboard
- [ ] Monitor error rates
- [ ] Track performance metrics
- [ ] Setup alerts for anomalies
- [ ] Regular health checks

### Documentation
- [ ] Update deployment documentation
- [ ] Document migration process
- [ ] Create runbook for common issues
- [ ] Update team on new procedures

## 🎯 Final Verification

### Go-Live Checklist
- [ ] All tests passed
- [ ] Performance benchmarks met
- [ ] Security review completed
- [ ] Backup procedures verified
- [ ] Team trained on new procedures
- [ ] Monitoring setup complete
- [ ] Rollback plan tested

### Sign-off
- [ ] Developer sign-off
- [ ] QA sign-off
- [ ] DevOps sign-off
- [ ] Product Owner sign-off

---

## 🚨 Emergency Contacts

- **Neon Support**: [Neon Documentation](https://neon.com/docs)
- **Prisma Support**: [Prisma Documentation](https://www.prisma.io/docs)
- **Internal Team**: [Contact Information]

## 📝 Notes

```
Tambahkan catatan khusus untuk migrasi ini:
- Versi database: 
- Timestamp migrasi: 
- Issues encountered: 
- Solutions applied: 
```

## 🔄 Quick Commands

```bash
# Test koneksi Neon
npm run neon:test

# Migrasi data
npm run neon:migrate

# Backup database Neon
npm run neon:backup

# Restore dari backup
npm run neon:restore --confirm

# Setup lengkap
npm run neon:setup