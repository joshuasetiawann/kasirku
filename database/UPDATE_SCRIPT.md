# Setup Database & Server

## 1. Jalankan SQL Migration

Buka Supabase Dashboard → SQL Editor, paste & jalankan `database/migration.sql`

Ini membuat semua tabel, RLS policies, dan stored procedures.

## 2. Seed Data

Jalankan server dulu:
```bash
npm start
```

Lalu panggil endpoint seed:
```bash
curl -X POST http://localhost:3001/api/seed
```

Atau buka browser, klik logo Atomy POS, seed akan otomatis jalan saat pertama kali.

## 3. Gunakan Aplikasi

Buka `http://localhost:3001` di browser. Pilih user untuk login.
Transaksi yang dilakukan akan otomatis tersimpan ke localStorage dan bisa disync ke Supabase.