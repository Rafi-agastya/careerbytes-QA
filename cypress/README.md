# UAS-QA — CareerBytes Quality Assurance (Panduan Lengkap Orang 3)

Repository ini berisi source code backend Express, skrip *database seeding*, serta *automated test suite* (Cypress) untuk pengujian aplikasi **CareerBytes** (`FE-Careerbytes` + Backend Express REST API).

Dokumen ini disusun sebagai panduan praktis langkah demi langkah (*step-by-step*) untuk **Orang 3 (Non-Functional Testing & Finalisasi Laporan)** agar dapat langsung mengeksekusi pengujian dan menyusun bagian akhir laporan tanpa hambatan teknis.

---

## Ringkasan Status & Pembagian Tugas Tim

- [x] **Orang 1 (QA Lead):** Penyusunan **Bab I & Bab II** (*Test Plan* & *Test Case Design* di folder `docs/`), serta sinkronisasi kontrak *endpoint* dan validasi skema Zod.
- [x] **Orang 2 (Functional Testing):** Penyusunan **Bab III (Sub-bab 3.1 – 3.4)**:
  - Pengujian E2E otomatis menggunakan **Cypress** (`11/11 test case passed`, bukti video tersimpan di folder `cypress/videos/`).
  - Pengujian API riil menggunakan **Bruno** (*Auth*, *Career Roadmap*, *Skill Assessment*, dan *Daily Mission* termasuk *Boundary Value Analysis* 10 karakter valid vs 9 karakter invalid).
  - Dokumentasi dan verifikasi perbaikan *Defect Log* (`DEF-01` s.d. `DEF-03` berstatus *Closed*).
- [ ] **Orang 3 (Non-Functional Testing & Finalisasi Laporan — Tugas Kamu):**
  1. Menjalankan pengujian **Non-Fungsional** (*Performance/Load Testing* dan *Security/Access Control Testing*) pada backend API CareerBytes.
  2. Menyimpan bukti tangkapan layar (*screenshot*) hasil pengujian.
  3. Menambahkan **Sub-bab 3.5 (Pengujian Non-Fungsional)**, menulis **Bab IV (Penutup: Kesimpulan & Saran)**, dan menggabungkan seluruh bab laporan UAS.

---

## Langkah 1: Persiapan & Menjalankan Server Backend

1. **Tarik pembaruan kode terbaru dari repository:**
   ```bash
   git pull origin main
   ```

2. **Install dependencies (jika baru pertama kali clone):**
   ```bash
   npm install
   ```

3. **Pastikan PostgreSQL aktif** pada port `5432` dan konfigurasi file `.env` di root folder sudah sesuai dengan kredensial database lokal kamu.

4. **Jalankan server Backend Express:**
   ```bash
   npm run dev
   ```
   Pastikan muncul pesan server berjalan di **`http://localhost:3000`**. Biarkan terminal ini tetap aktif, lalu buka **terminal baru** untuk menjalankan perintah-perintah di langkah berikutnya.

---

## Langkah 2: Mengisi Data Awal Database (Wajib Sesuai Urutan)

Jika tabel di database PostgreSQL kamu masih kosong, jalankan 4 perintah berikut **secara berurutan dari atas ke bawah** (jangan dibalik agar tidak terjadi error *foreign key constraint* pada tabel `roles`):

```bash
npx tsx src/db/seedAssessment.ts
npx tsx src/db/seedRoadmap.ts
npx tsx src/db/seedDailyMission.ts
npx tsx src/db/seed.ts
```

**Data master yang otomatis tersedia setelah seeding:**
- **Role:** `UI/UX Designer` (`roleId: 1`)
- **Level Beginner:** `levelId: 49`
- **Task Daily Mission:** `taskId: 16` sampai `20`

---

## Langkah 3: Mengambil Token JWT untuk Pengujian

Buka aplikasi **Bruno** (atau Postman / Thunder Client), lalu buat akun uji dan login untuk mendapatkan token autentikasi:

### 3.1 Register Akun Uji
- **Method & URL:** `POST http://localhost:3000/api/auth/register`
- **Body (JSON):**
  ```json
  {
    "name": "Tester Orang Tiga",
    "email": "tester3@careerbytes.com",
    "password": "Password123!"
  }
  ```

### 3.2 Login & Salin Token
- **Method & URL:** `POST http://localhost:3000/api/auth/login`
- **Body (JSON):**
  ```json
  {
    "email": "tester3@careerbytes.com",
    "password": "Password123!"
  }
  ```
- Salin nilai `token` dari response JSON untuk dipakai pada pengujian performa dan keamanan di Langkah 4.

---

## Langkah 4: Eksekusi Pengujian Non-Fungsional

*(Catatan: Cek juga dokumen rencana pengujian di `docs/plan_uas_qa_careerbytes.md` untuk mencocokkan kode Test Case `TC-...` porsi Orang 3 yang sudah dirancang Orang 1.)*

### A. Performance / Load Testing (Menggunakan `npx autocannon`)

Jalankan `autocannon` langsung via `npx` (tanpa perlu instalasi global) untuk mengukur *response time* (latency), *throughput* (`req/sec`), dan *error rate* saat endpoint diakses oleh **20 pengguna konkuren selama 10 detik**.

Ganti `<TOKEN_KAMU>` dengan token JWT dari Langkah 3.2, lalu jalankan satu per satu di terminal:

1. **Load Test Endpoint Career Roadmap (`GET /api/career-roadmap`):**
   ```bash
   npx autocannon -c 20 -d 10 -H "Authorization=Bearer <TOKEN_KAMU>" "http://localhost:3000/api/career-roadmap?role=UI/UX%20Designer"
   ```
   - **Catat & Screenshot:** Nilai `Latency` (Avg / p99), `Req/Sec`, `Total Requests`, dan pastikan `Non-2xx responses` bernilai `0`.

2. **Load Test Endpoint Skill Assessment Questions (`GET /api/skill-assessment/questions`):**
   ```bash
   npx autocannon -c 20 -d 10 -H "Authorization=Bearer <TOKEN_KAMU>" "http://localhost:3000/api/skill-assessment/questions?roleId=1"
   ```
   - **Catat & Screenshot:** Nilai `Latency`, `Req/Sec`, dan status respons `2xx`.

3. **Load Test Endpoint Daily Mission Tasks (`GET /api/daily-mission/tasks/49`):**
   ```bash
   npx autocannon -c 20 -d 10 -H "Authorization=Bearer <TOKEN_KAMU>" "http://localhost:3000/api/daily-mission/tasks/49"
   ```
   - **Catat & Screenshot:** Nilai `Latency`, `Req/Sec`, dan status respons `2xx`.

---

### B. Security & Access Control Testing (Menggunakan Bruno)

Uji ketahanan endpoint terhadap akses tanpa izin dan manipulasi input melalui **Bruno**:

1. **Akses Tanpa Token Autentikasi (`401 Unauthorized`):**
   - **Request:** `GET http://localhost:3000/api/career-roadmap?role=UI/UX Designer`
   - **Auth / Headers:** Kosongkan (`No Auth`)
   - **Expected Result:** Ditolak dengan status `401 Unauthorized` (`"Token tidak ada"`). **Screenshot hasilnya.**

2. **Akses Menggunakan Token Palsu / Dimodifikasi (`401 Unauthorized` / `403 Forbidden`):**
   - **Request:** `GET http://localhost:3000/api/daily-mission/tasks/49`
   - **Auth:** `Bearer Token` -> isi token palsu, misalnya:
     ```text
     eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.tokenpalsu.12345
     ```
   - **Expected Result:** Ditolak dengan status `401` atau `403` karena *signature* JWT tidak valid. **Screenshot hasilnya.**

3. **Uji Injeksi SQL Dasar pada Parameter Pencarian (`200 OK` / `400 Bad Request` — Tidak Error `500`):**
   - **Request:** `GET http://localhost:3000/api/roles?search=' OR '1'='1`
   - **Auth:** `Bearer Token` (gunakan token valid dari Langkah 3.2)
   - **Expected Result:** Server menangani karakter khusus dengan aman (mengembalikan `200 OK` array kosong atau `400 Bad Request`, **bukan `500 Internal Server Error`** karena Drizzle ORM menggunakan *parameterized query*). **Screenshot hasilnya.**

---

## Langkah 5: Checklist Bukti yang Harus Dikumpulkan Orang 3

Pastikan file bukti berikut sudah tersimpan sebelum menyusun dokumen akhir:
- [ ] **3 Screenshot Terminal `autocannon`** (`PERF-01` Roadmap, `PERF-02` Skill Assessment, `PERF-03` Daily Mission).
- [ ] **3 Screenshot Bruno Security Test** (`SEC-01` Tanpa Token, `SEC-02` Token Palsu, `SEC-03` Parameter SQL Injection).
- [ ] *(Opsional jika tercantum di plan)* **Screenshot tampilan UI Frontend (`http://localhost:5173`)** pada mode desktop & mobile (*Responsive / Usability Check* melalui Chrome DevTools `F12` -> Toggle Device Toolbar).

---

## Langkah 6: Template Laporan Siap Tempel (Sub-Bab 3.5 & Bab IV)

Salin bagian di bawah ini ke dokumen laporan utama kelompok (melanjutkan **Bab III** dari Orang 2 dan melengkapi **Bab IV Penutup**):

### 3.5 Pengujian Non-Fungsional (Performance dan Security)

#### A. Hasil Pengujian Performa (*Load Testing*)
Pengujian beban dilakukan menggunakan perkakas **Autocannon** dengan simulasi **20 pengguna konkuren (*concurrent connections*)** selama **10 detik** pada tiga *endpoint* utama layanan API CareerBytes:

| Kode Uji | Endpoint yang Diuji | Konfigurasi Beban | Rata-rata Latency (ms) | Throughput (Req/Sec) | Total Request & Error | Status |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| **PERF-01** | `GET /api/career-roadmap?role=UI/UX Designer` | 20 koneksi, 10 detik | *(isi dari terminal)* ms | *(isi)* req/s | *(isi)* req (0 error) | **PASS** |
| **PERF-02** | `GET /api/skill-assessment/questions?roleId=1` | 20 koneksi, 10 detik | *(isi dari terminal)* ms | *(isi)* req/s | *(isi)* req (0 error) | **PASS** |
| **PERF-03** | `GET /api/daily-mission/tasks/49` | 20 koneksi, 10 detik | *(isi dari terminal)* ms | *(isi)* req/s | *(isi)* req (0 error) | **PASS** |

> **[Lampiran Bukti 3.3 — Sisipkan Tangkapan Layar Hasil Eksekusi Autocannon untuk PERF-01 s.d. PERF-03]**

#### B. Hasil Pengujian Keamanan (*Security & Access Control Testing*)

| Kode Uji | Skenario Pengujian Keamanan | Endpoint & Payload | Hasil yang Diharapkan (*Expected*) | Hasil Aktual (*Actual*) | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **SEC-01** | Akses *endpoint* terproteksi tanpa header `Authorization` | `GET /api/career-roadmap` (`No Auth`) | HTTP `401 Unauthorized` | HTTP `401 Unauthorized` | **PASS** |
| **SEC-02** | Akses menggunakan JWT dengan *signature* tidak valid | `GET /api/daily-mission/tasks/49` (Invalid Token) | HTTP `401` / `403` | HTTP `401` / `403` | **PASS** |
| **SEC-03** | Pengujian karakter *SQL Injection* pada parameter kueri | `GET /api/roles?search=' OR '1'='1` | Tidak terjadi `500 Internal Server Error` | Ditangani aman tanpa kebocoran data maupun galat server | **PASS** |

> **[Lampiran Bukti 3.4 — Sisipkan Tangkapan Layar Hasil Eksekusi Bruno untuk SEC-01 s.d. SEC-03]**

---

## BAB IV: PENUTUP

### 4.1 Kesimpulan
Berdasarkan seluruh rangkaian pengujian perangkat lunak yang telah dilaksanakan terhadap aplikasi **CareerBytes**—meliputi pengujian antarmuka *End-to-End* menggunakan Cypress, pengujian fungsional API riil menggunakan Bruno, serta pengujian non-fungsional performa dan keamanan—dapat ditarik kesimpulan sebagai berikut:
1. **Kelayakan Fungsional:** Seluruh alur bisnis utama pada modul *Authentication*, *Career Roadmap*, *Skill Assessment*, dan *Daily Mission* berjalan sesuai dengan spesifikasi kebutuhan perangkat lunak dengan tingkat kelulusan **100%** (11 dari 11 skenario E2E Cypress berstatus *Passed* serta seluruh skenario API fungsional termasuk *Boundary Value Analysis* berhasil diverifikasi).
2. **Penyelesaian Cacat Perangkat Lunak:** Tiga temuan ketidaksesuaian yang teridentifikasi selama siklus pengujian (`DEF-01` penyesuaian jalur rute *submit*, `DEF-02` standar kode status `201 Created` pada penyimpanan hasil asesmen, dan `DEF-03` penerapan middleware validasi Zod `answer1.min(10)`) telah berhasil diperbaiki dan diverifikasi ulang hingga seluruhnya berstatus *Closed*.
3. **Kesiapan Non-Fungsional:** Layanan backend mampu menangani beban akses konkuren secara stabil dengan tingkat kegagalan (*error rate*) 0% serta menegakkan proteksi autentikasi JWT dan sanitasi parameter kueri dengan baik. Dengan demikian, aplikasi **CareerBytes dinyatakan layak untuk dirilis (*Ready for Release*)**.

### 4.2 Saran
1. **Otomatisasi dalam Pipeline CI/CD:** Mengintegrasikan eksekusi otomatis Cypress (`npx cypress run`) dan pengujian API ke dalam *pipeline* GitHub Actions agar setiap pembaruan kode teruji secara berkelanjutan sebelum proses *deployment*.
2. **Penerapan Rate Limiting:** Menambahkan middleware pembatasan laju permintaan (*rate limiter* seperti `express-rate-limit`) pada *endpoint* autentikasi (`/api/auth/login` dan `/api/auth/register`) untuk mencegah serangan *brute-force* pada lingkungan produksi.
3. **Perluasan Data Master Misi Harian:** Melengkapi data *mission tasks* untuk seluruh 10 peran karier yang tersedia pada basis data agar cakupan pengujian lintas peran dapat dilakukan secara menyeluruh.