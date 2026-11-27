# Panduan & Rencana Kerja Rinci: Orang 1 (QA Lead & Test Architect)

Dokumen ini merupakan panduan operasional langkah demi langkah bagi **Orang 1 (Mahasiswa 1)** yang memegang peran sebagai **QA Lead & Test Architect / Test Design Analyst** dalam pengerjaan UAS Software Testing & Quality Assurance pada sistem **CareerBytes Backend REST API**.

---

## 1. Goal Description

Sebagai **Orang 1**, tanggung jawab utama Anda adalah menjadi arsitek pengujian (*Test Architect*) dan perancang desain kasus uji (*Test Designer*). Anda bertanggung jawab penuh atas:
1. **Soal 1 (Bobot 15%)**: Fondasi identifikasi sistem, spesifikasi kebutuhan fungsional & non-fungsional, serta analisis risiko kegagalan sistem.
2. **Soal 2 (Bobot 25%)**: Penyusunan dokumen *Master Test Plan* formal dan perancangan minimal 8–12 *Test Cases* dengan teknik *Equivalence Partitioning* (EP) dan *Boundary Value Analysis* (BVA).
3. **Soal 4 (Kontribusi 20%)**: Merumuskan kriteria penerimaan rilis (*Exit / Release Criteria*) dan rekomendasi keputusan rilis (*Go / Conditional Go / No-Go*).

---

## 2. User Review Required

> [!IMPORTANT]
> **Tabel Test Case Hasil Rancangan Anda Adalah Kontrak Kerja Tim**:
> - Tabel Test Case yang Anda buat pada **Soal 2** akan langsung dieksekusi oleh **Orang 2** (untuk automated script Jest/Supertest) dan **Orang 3** (untuk non-functional baseline).
> - Pastikan endpoint, method HTTP, payload JSON, dan expected HTTP status code yang Anda rancang presisi 100% dengan kode sumber CareerBytes (`authSchema.ts`, `skillAssessment.ts`, dll.).

> [!TIP]
> Semua batasan nilai (*boundaries*) sudah kita telusuri langsung dari kode sumber backend di `src/validators/`:
> - Panjang nama: min 3 karakter (`authSchema.ts`)
> - Panjang password: min 6 karakter (`authSchema.ts`)
> - Index opsi jawaban assessment: integer rentang $0 \le x \le 3$ (`skillAssessment.ts`)
> - Array jawaban assessment: minimal 1 elemen (`skillAssessment.ts`)
> - Jawaban task daily mission: minimal 10 karakter (`dailyMission.ts`)

---

## 3. Rincian Langkah Kerja Operasional Orang 1

```mermaid
flowchart TD
    Step1["Langkah 1: Tulis Soal 1 (Sistem, Kebutuhan FR/NFR, Risk Matrix FMEA)"]
    Step2["Langkah 2: Susun Dokumen Master Test Plan (IEEE 829 Style)"]
    Step3["Langkah 3: Rancang 10-12 Test Case Formal dengan Teknik EP & BVA"]
    Step4["Langkah 4: Serahkan Test Case ke Orang 2 (Automated) & Orang 3 (Non-Functional)"]
    Step5["Langkah 5: Bersama Orang 3, Tetapkan Ambang Batas Kelayakan Rilis (Soal 4)"]

    Step1 --> Step2 --> Step3 --> Step4 --> Step5
```

---

### Bagian A: Panduan Pengerjaan Soal 1 (Identifikasi Sistem, Kebutuhan, dan Risiko)

Anda harus menyusun 3 sub-bab untuk menjawab butir soal 1:

#### 1.a. Profil & Objek Sistem Informasi
Tuliskan deskripsi formal sistem CareerBytes:
- **Nama Sistem**: CareerBytes Backend REST API.
- **Arsitektur Teknis**: Monolithic Modular REST API berbasis Node.js/Express.js dengan TypeScript, Drizzle ORM, database PostgreSQL, autentikasi stateless JSON Web Token (JWT) + Passport (Google/GitHub OAuth), serta schema validator Zod.
- **Tujuan Bisnis**: Menyediakan layanan backend terpadu untuk platform bimbingan dan akselerasi karier talenta teknologi di Indonesia melalui rekomendasi roadmap, assessment kompetensi, dan tugas harian terpandu (*daily missions*).

#### 1.b. Pengguna (Persona), Kebutuhan Fungsional (FR), & Non-Fungsional (NFR)
1. **Persona Pengguna**:
   - **Persona 1: Jobseeker / Fresh Graduate IT** — Butuh mengukur level skill melalui assessment objektif dan mengikuti roadmap standar industri.
   - **Persona 2: Career Switcher** — Membutuhkan panduan kurikulum belajar terstruktur dari nol dan latihan tugas harian.
   - **Persona 3: Administrator / Content Manager** — Memelihara database bank soal, data tren keterampilan teknologi, dan milestone roadmap.
2. **Kebutuhan Fungsional (FR)**:
   - `FR-01`: Sistem mampu mendaftarkan pengguna baru dan mengautentikasi pengguna via email/password dan OAuth.
   - `FR-02`: Sistem mampu menyajikan daftar peran karier (*job roles*) dan daftar tren keahlian industri (*trending skills*).
   - `FR-03`: Sistem mampu menyajikan bank soal kuis teknis berdasarkan peran karier yang dipilih pengguna.
   - `FR-04`: Sistem mampu memvalidasi, menilai secara otomatis (*auto-grading*), dan menyimpan hasil skor *skill assessment* pengguna.
   - `FR-05`: Sistem mampu menampilkan tahapan kurikulum (*career roadmap stages*) sesuai spesialisasi peran.
   - `FR-06`: Sistem mampu mengelola progres tugas harian pengguna (*daily missions*) serta melacak jumlah hari konsistensi (*streak*).
3. **Kebutuhan Non-Fungsional (NFR)**:
   - `NFR-01 (Security)`: Token JWT harus ditandatangani secara kriptografis dengan algoritma HS256 dan rahasia yang kuat; kata sandi wajib di-hash menggunakan `bcrypt` dengan cost factor 10.
   - `NFR-02 (Performance)`: Waktu tanggap (*latency response time*) endpoint query data tidak melebihi 250 ms pada kondisi 50 concurrent users.
   - `NFR-03 (Reliability / Data Integrity)`: Seluruh payload request wajib divalidasi secara ketat oleh schema parser (Zod) sebelum menyentuh lapisan database layer.
   - `NFR-04 (Maintainability / Documentation)`: Seluruh endpoint terdokumentasi secara interaktif melalui OpenAPI 3.0 / Swagger UI di `/api/docs`.

#### 1.c. Analisis Risiko & Matriks Kegagalan Sistem (FMEA / Risk Matrix)
Susun tabel analisis risiko kegagalan sistem (minimal 3 risiko) beserta estimasi keparahan (*Severity*) dan dampaknya:

| Risk ID | Deskripsi Risiko / Skenario Kegagalan | Kemungkinan (*Likelihood*) | Dampak (*Severity*) | Dampak terhadap Pengguna & Organisasi | Strategi Mitigasi / QA Control |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **RSK-01** | **Kebocoran / Pemalsuan Token JWT**<br/>Penggunaan secret key yang lemah atau tidak adanya validasi masa kadaluarsa token. | Rendah | Kritis (*Critical*) | Akun pengguna dapat dibajak; pihak ketiga dapat mengakses endpoint privat dan mengubah data asesmen/progres pengguna tanpa hak. | Pengujian keamanan otentikasi; verifikasi algoritma tanda tangan token dan pengujian token expired/tampered. |
| **RSK-02** | **Kelebihan Beban saat Submit Asesmen Serentak**<br/>Lonjakan submission asesmen saat tenggat waktu seleksi/lomba. | Sedang | Tinggi (*Major*) | Database lock atau server *out-of-memory*, request timeout, jawaban kuis pengguna hilang dan harus mengulang dari awal. | Pengujian beban (*Load/Stress Testing*) dengan k6; implementasi database connection pooling dan optimasi query. |
| **RSK-03** | **Inkonsistensi Perhitungan Skor & Streak Harian**<br/>Adanya manipulasi payload index opsi jawaban atau pengiriman ganda (*double-click submission*). | Sedang | Sedang (*Moderate*) | Pengguna mendapatkan rekomendasi roadmap yang salah; integritas reputasi platform CareerBytes di mata pengguna menurun. | Validasi ketat batas rentang nilai (Boundary Value Analysis); uji konkurensi dan idempotensi pada endpoint submit. |

---

### Bagian B: Panduan Pengerjaan Soal 2 (Test Plan & Test Case Design)

#### 2.a. Master Test Plan (Struktur Sesuai IEEE 829)
Tuliskan 4 pilar utama Test Plan:
1. **Tujuan Pengujian**:
   - Memvalidasi seluruh fungsi inti CareerBytes Backend bekerja sesuai spesifikasi kebutuhan bisnis.
   - Mengidentifikasi celah cacat (*defects*), kelemahan validasi input, dan potensi kerentanan keamanan sebelum aplikasi diintegrasikan dengan frontend.
   - Memastikan API memiliki ketahanan (*stability*) dan waktu respons yang dapat diterima di bawah beban concurrent requests.
2. **Ruang Lingkup Pengujian (*Scope*)**:
   - *In-Scope*: Modul Autentikasi (`/api/auth`), Modul Skill Assessment (`/api/skill-assessment`), Modul Career Roadmap (`/api/career-roadmap`), Modul Daily Mission (`/api/daily-mission`), validasi middleware Zod, verifikasi status HTTP, pengujian beban k6, dan audit keamanan JWT/npm audit.
   - *Out-of-Scope*: Antarmuka visual frontend client, performa jaringan ISP eksternal, dan integrasi server pihak ketiga (Google/GitHub OAuth live server).
3. **Strategi Pengujian**:
   - *Metode*: Black-Box Testing (Functional API) dan White/Grey-Box Testing (Inspeksi schema Drizzle & Zod).
   - *Level Pengujian*: Integration Testing pada level endpoint HTTP REST API dan System Testing.
   - *Jenis Pengujian*: Functional Testing, Boundary Value Testing, Negative Testing, Performance Testing, dan Security Testing.
4. **Matriks Prioritas Pengujian**:
   - **P1 (High / Critical)**: Alur otentikasi (registrasi, login, proteksi token) dan kalkulasi skor assessment.
   - **P2 (Medium / Major)**: Alur progres misi harian (*daily mission*) dan query tahapan roadmap.
   - **P3 (Low / Minor)**: Endpoint katalog trending skills dan rendering dokumentasi Swagger UI.

---

#### 2.b & 2.c. Desain Test Case Formal (Teknik EP dan BVA)
Rancang **10 Test Case** komprehensif berikut. Tabel ini siap Anda masukkan langsung ke lembar laporan:

| Test Case ID | Modul / Endpoint | Skenario Uji | Teknik Desain | Jenis Skenario | Prekondisi & Input Data (Payload / Query) | Expected HTTP Code & Response | Prioritas |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-AUTH-01** | `POST /api/auth/register` | Registrasi dengan data lengkap & valid | Equivalence Partitioning (Valid Partition) | Positif | Database aktif.<br/>`{"name": "Budi Santoso", "email": "budi.valid@mail.com", "password": "password123"}` | `201 Created`<br/>`success: true`, data user baru terbentuk | P1 |
| **TC-AUTH-02** | `POST /api/auth/register` | Registrasi dengan format email tidak valid (tanpa @) | Equivalence Partitioning (Invalid Partition) | Negatif | `{"name": "Budi Santoso", "email": "budiinvalidmail.com", "password": "password123"}` | `400 Bad Request`<br/>Pesan error: `"Format email tidak valid"` | P1 |
| **TC-AUTH-03** | `POST /api/auth/register` | Registrasi dengan password tepat 5 karakter (Batas Bawah - 1) | Boundary Value Analysis (BVA Min - 1) | Kondisi Batas (Negatif) | Syarat panjang password $\ge 6$.<br/>`{"name": "Budi", "email": "budi5@mail.com", "password": "12345"}` | `400 Bad Request`<br/>Pesan error: `"Password minimal 6 karakter"` | P1 |
| **TC-AUTH-04** | `POST /api/auth/register` | Registrasi dengan password tepat 6 karakter (Batas Bawah) | Boundary Value Analysis (BVA Exact Min) | Kondisi Batas (Positif) | Syarat panjang password $\ge 6$.<br/>`{"name": "Budi", "email": "budi6@mail.com", "password": "123456"}` | `201 Created`<br/>Registrasi sukses, password berhasil di-hash | P1 |
| **TC-AUTH-05** | `POST /api/auth/login` | Login dengan email terdaftar dan password yang cocok | Equivalence Partitioning (Valid) | Positif | User sudah terdaftar di DB.<br/>`{"email": "budi.valid@mail.com", "password": "password123"}` | `200 OK`<br/>Menerima objek `token` (JWT string) valid | P1 |
| **TC-AUTH-06** | `POST /api/auth/login` | Login dengan email terdaftar tetapi password salah | Equivalence Partitioning (Invalid) | Negatif | User terdaftar.<br/>`{"email": "budi.valid@mail.com", "password": "salahPassword"}` | `401 Unauthorized` atau `400 Bad Request`<br/>Pesan kredensial tidak cocok | P1 |
| **TC-ASSESS-01** | `GET /api/skill-assessment/questions` | Mengambil soal assessment dengan token valid dan role valid | Equivalence Partitioning (Valid) | Positif | Header: `Authorization: Bearer <valid_token>`<br/>Query: `?role=Backend Engineer` | `200 OK`<br/>`total: 10`, array `data` berisi daftar pertanyaan | P1 |
| **TC-ASSESS-02** | `GET /api/skill-assessment/questions` | Mengambil soal assessment tanpa menyertakan Header Authorization | Security Partition (Unauthenticated) | Negatif | Header `Authorization` dikosongkan.<br/>Query: `?role=Backend Engineer` | `401 Unauthorized`<br/>Akses ditolak | P1 |
| **TC-ASSESS-03** | `POST /api/skill-assessment/submit` | Submit jawaban dengan selectedOption di luar rentang valid (BVA Batas Atas + 1) | Boundary Value Analysis (BVA Max + 1) | Kondisi Batas (Negatif) | Valid options: 0..3.<br/>Input: `{"roleId": 3, "answers": [{"questionId": 1, "selectedOption": 4}]}` | `400 Bad Request`<br/>Zod error: rentang selectedOption maks 3 | P1 |
| **TC-ASSESS-04** | `POST /api/skill-assessment/submit` | Submit jawaban dengan array answers kosong `[]` (BVA Batas Bawah - 1) | Boundary Value Analysis (BVA Array Min - 1) | Kondisi Batas (Negatif) | Syarat: minimal 1 jawaban.<br/>Input: `{"roleId": 3, "answers": []}` | `400 Bad Request`<br/>Pesan error: `"Minimal 1 jawaban"` | P1 |
| **TC-ASSESS-05** | `POST /api/skill-assessment/submit` | Submit 10 jawaban valid lengkap | Equivalence Partitioning (Valid Nominal) | Positif | Token valid.<br/>Input: `{"roleId": 3, "answers": [{"questionId": 1, "selectedOption": 0}, ...]}` | `201 Created`<br/>Menampilkan kalkulasi skor & status rekomendasi | P1 |
| **TC-DM-01** | `POST /api/daily-mission/task/:taskId/submit` | Submit tugas harian dengan panjang teks jawaban 9 karakter (BVA Min - 1) | Boundary Value Analysis (BVA Min - 1) | Kondisi Batas (Negatif) | Syarat jawaban minimal 10 karakter.<br/>Endpoint: `POST /api/daily-mission/task/1/submit`<br/>Payload: `{"figmaLink": "https://figma.com/file/abc123", "answer1": "123456789", "answer2": "Jawaban refleksi kedua valid", "answer3": "Jawaban refleksi ketiga valid"}` | `400 Bad Request`<br/>Pesan error: `"Jawaban 1 minimal 10 karakter"` | P2 |

---

### Bagian C: Panduan Koordinasi dan Kontribusi Soal 4 (Kelayakan Rilis)

Setelah Anda menyelesaikan draf Soal 1 dan Soal 2:
1. **Koordinasi dengan Orang 2**:
   - Bagikan daftar 10 Test Case di atas kepada Orang 2 untuk dituliskan kode otomatisnya (`test suite` Jest/Supertest).
2. **Koordinasi dengan Orang 3**:
   - Informasikan endpoint kritis (`/api/auth/login` dan `/api/skill-assessment/submit`) agar diuji ketahanan performanya menggunakan k6 oleh Orang 3.
3. **Penyusunan Keputusan Rilis (Soal 4.c)**:
   - Bersama Orang 3, tetapkan aturan kelayakan rilis (*Release Policy*):
     - **GO**: 0 Critical defect, 0 Major defect, Pass Rate $\ge 95\%$.
     - **CONDITIONAL GO**: 0 Critical defect, $\le 2$ Major defects (dengan workarounds yang jelas), Pass Rate $80\% - 94\%$.
     - **NO-GO**: Ditemukan $\ge 1$ Critical defect (misal: bypass autentikasi, server crash berulang, kebocoran data) atau Pass Rate $< 80\%$.
   - Tuliskan justifikasi formal berdasarkan hasil eksekusi riil tim.

---

## 4. Verification Plan

Untuk memvalidasi bahwa seluruh pekerjaan Orang 1 memenuhi rubrik penilaian dosen (100% skor butir):

### Checklist Verifikasi Orang 1:
- [ ] **Soal 1.a**: Nama sistem, arsitektur, dan tujuan bisnis diuraikan jelas dan logis.
- [ ] **Soal 1.b**: 3 persona pengguna dan rincian FR-01 s/d FR-06 serta NFR-01 s/d NFR-04 terdefinisi terstruktur.
- [ ] **Soal 1.c**: Minimal 3 risiko kegagalan sistem dipetakan ke dalam tabel FMEA lengkap dengan dampak dan mitigasinya.
- [ ] **Soal 2.a**: Dokumen Test Plan memuat Tujuan, Ruang Lingkup, Strategi, dan Prioritas Pengujian.
- [ ] **Soal 2.b**: Tersedia minimal 8 test case (dalam draf ini tersedia 12 test case) yang mencakup skenario positif, negatif, dan kondisi batas.
- [ ] **Soal 2.c**: Minimal dua teknik desain formal (Equivalence Partitioning dan Boundary Value Analysis) diterapkan secara eksplisit pada kolom teknik uji.
- [ ] **Handover Tim**: Seluruh test case siap dipassing ke Orang 2 dan Orang 3.
