# Implementation Plan: UAS Software Testing & Quality Assurance (CareerBytes-Capstone)

Rencana kerja komprehensif untuk pengerjaan UAS Project-Based Mata Kuliah **Software Testing & Quality Assurance** (Fakultas Ilmu Komputer UPN "Veteran" Jakarta) dengan objek sistem informasi **CareerBytes Backend REST API** untuk tim beranggotakan **3 orang**.

---

## 1. Goal Description

Tujuan dari proyek ini adalah melaksanakan siklus pengujian perangkat lunak end-to-end pada sistem **CareerBytes Backend REST API** (Express.js, TypeScript, PostgreSQL, Drizzle ORM, JWT, Passport, Zod). 

Pengujian ini mencakup 4 capaian pembelajaran dan butir soal ujian:
1. **Soal 1 (15%)**: Identifikasi sistem, stakeholder, kebutuhan fungsional (FR) & non-fungsional (NFR), serta analisis risiko kegagalan sistem.
2. **Soal 2 (25%)**: Penyusunan Master Test Plan dan perancangan minimal 8 test case menggunakan minimal dua teknik desain formal (*Equivalence Partitioning* dan *Boundary Value Analysis*).
3. **Soal 3 (30%)**: Eksekusi Functional Testing, Non-Functional Testing (Performance Testing & Security Testing), serta Automated Testing dengan *evidence* aktual (screenshot, log, report).
4. **Soal 4 (30%)**: Analisis temuan defect (severity classification), perhitungan metrik pengujian (*Pass Rate*, *Defect Density*, dll.), evaluasi kualitas, rekomendasi perbaikan, serta keputusan kelayakan rilis (*Go / Conditional Go / No-Go*).

---

## 2. User Review Required

> [!IMPORTANT]
> **Keputusan Tooling Pengujian Otomatis & Non-Fungsional**:
> 1. **Automated Functional Testing**: Kami merekomendasikan **Jest + Supertest** (native TypeScript/Node.js) atau **Postman Collection Runner + Newman CLI**. Jest + Supertest sangat ideal karena terintegrasi langsung dengan repository kode Express.js ini dan dapat menghasilkan laporan coverage otomatis.
> 2. **Performance Testing (Non-Functional 1)**: Kami merekomendasikan **k6** atau **Autocannon** untuk menguji ketahanan API pada skenario beban (misal 50–100 virtual users serentak pada submit assessment & login).
> 3. **Security Testing (Non-Functional 2)**: Menggunakan audit keamanan pasif/aktif: verifikasi JWT expired/tampered, validasi SQL Injection/Zod schema bypass, analisis header keamanan (OWASP recommendations), dan `npm audit`.

> [!NOTE]
> Proyek yang diuji adalah REST API Backend. Bukti pengujian (*evidence*) akan berupa:
> - Log eksekusi terminal (Jest/Supertest/Newman/k6)
> - Export laporan HTML/JSON test runner
> - Screenshot response status code & body (Postman / HTTP client)
> - Ringkasan metrik performa & defect log

---

## 3. Pembagian Tugas & Tanggung Jawab (Tim 3 Orang)

Untuk menjamin keadilan beban kerja (*workload balance*) dan akuntabilitas individu sesuai bobot nilai soal:

```mermaid
graph TD
    subgraph Tim 3 Orang
        M1["Mahasiswa 1: QA Lead & Test Architect<br/>(Fokus: Soal 1 & Soal 2)"]
        M2["Mahasiswa 2: Functional & Automation QA Engineer<br/>(Fokus: Soal 2 & Soal 3)"]
        M3["Mahasiswa 3: Non-Functional & Quality Analyst<br/>(Fokus: Soal 3 & Soal 4)"]
    end

    M1 -->|Deliverable| D1["Identifikasi Sistem, FR/NFR, Risk Matrix, Master Test Plan, Test Case Design (EP & BVA)"]
    M2 -->|Deliverable| D2["Setup Environment, Scripting Automated Test (Jest/Supertest), Eksekusi Functional Test & Evidence"]
    M3 -->|Deliverable| D3["Eksekusi Performance (k6) & Security Test, Defect Logging & Severity, Metrik QA, Rekomendasi Rilis"]

    D1 & D2 & D3 --> FinalReport["Laporan Akhir UAS STQA & Lampiran Evidence"]
```

### Rincian Peran & Tanggung Jawab Anggota:

| Anggota | Role | Fokus Soal | Tanggung Jawab Utama | Deliverables Individu |
| :--- | :--- | :--- | :--- | :--- |
| **Mahasiswa 1** | **QA Lead & Test Architect** | **Soal 1** (100%)<br/>**Soal 2** (60%)<br/>**Soal 4** (20%) | - Menguraikan profil sistem, pengguna (persona), FR, dan NFR.<br/>- Mengidentifikasi 3+ risiko kritis kegagalan sistem beserta dampaknya.<br/>- Menyusun Master Test Plan (tujuan, ruang lingkup, strategi, prioritas).<br/>- Merancang desain Test Case menggunakan teknik **Equivalence Partitioning (EP)** dan **Boundary Value Analysis (BVA)**.<br/>- Membantu sintesis kesimpulan rilis pada Soal 4. | - Bab 1: Identifikasi Sistem, Profil Pengguna, FR/NFR, Risk Matrix.<br/>- Bab 2: Dokumen Test Plan & Tabel Test Case EP + BVA.<br/>- Bagian Rekomendasi Keputusan Rilis. |
| **Mahasiswa 2** | **Functional & Automation QA Engineer** | **Soal 2** (40%)<br/>**Soal 3** (60%) | - Membantu perancangan test case skenario positif, negatif, dan kondisi batas untuk modul Career Roadmap & Daily Mission.<br/>- Menyiapkan environment pengujian lokal (konfigurasi `.env`, seeding database PostgreSQL).<br/>- Mengimplementasikan **Automated Testing** (Jest + Supertest atau Newman).<br/>- Menjalankan functional test manual dan terotomatisasi.<br/>- Mengumpulkan evidence aktual (log terminal, screenshot status pass/fail). | - Test Suite Script Automated Testing (`/tests/functional/`).<br/>- Bab 3: Matriks Hasil Eksekusi Functional Test (Actual Result, Pass/Fail).<br/>- Folder Evidence / Tangkapan Layar & Log Eksekusi. |
| **Mahasiswa 3** | **Non-Functional & Quality Evaluation Analyst** | **Soal 3** (40%)<br/>**Soal 4** (80%) | - Merancang dan mengeksekusi **Non-Functional Testing** (Performance Test dengan k6/Autocannon + Security Test JWT/Input Injection).<br/>- Mengumpulkan log dan grafik latensi (p95, p99, throughput RPS).<br/>- Mengidentifikasi, mencatat, dan mengklasifikasikan temuan defect berdasarkan severity (Critical, Major, Minor).<br/>- Menghitung metrik pengujian formal (Test Pass Rate, Defect Density).<br/>- Menyusun evaluasi kualitas, rekomendasi perbaikan teknis, dan menentukan keputusan rilis (*Go / Conditional Go / No-Go*). | - Bab 3: Laporan Hasil Performance & Security Testing.<br/>- Bab 4: Defect Log & Severity Classification.<br/>- Perhitungan Metrik Pengujian & Rumus.<br/>- Lembar Rekomendasi Rilis (*Release Decision Document*). |

---

## 4. Rencana Kerja Terperinci per Soal

### Soal 1: Identifikasi Sistem, Kebutuhan, dan Risiko (Bobot 15%)
- **Objek Sistem**: CareerBytes Backend REST API.
- **Fungsi Utama**: Platform bimbingan karier teknologi untuk membantu talenta muda memilih spesialisasi profesi IT, memantau *trending skills*, mengevaluasi kompetensi melalui *skill assessment*, dan menjalankan tugas harian terstruktur (*daily mission*) sesuai roadmap karier.
- **Persona Pengguna**:
  1. *Jobseeker / Mahasiswa IT*: Pengguna yang ingin mengukur kesiapan skill dan mengikuti roadmap karier.
  2. *Career Switcher*: Pengguna non-IT yang membutuhkan kurikulum belajar terarah dan rekomendasi peran.
  3. *Administrator / Platform Maintainer*: Pengelola konten roadmap, data pertanyaan assessment, dan data trending skills.
- **Kebutuhan Fungsional (FR)**:
  - FR-01: Autentikasi Pengguna (Registrasi, Login JWT, OAuth Google/GitHub).
  - FR-02: Manajemen Profil & Role (Role selection, detail role).
  - FR-03: Katalog Trending Skills (Daftar skill teratas industri).
  - FR-04: Skill Assessment (Pengambilan soal berdasarkan role, kalkulasi skor jawaban, penyimpanan histori).
  - FR-05: Career Roadmap & Stages (Visualisasi langkah karier dan milestone belajar).
  - FR-06: Daily Mission & Progress Tracking (Checklist tugas harian dan pencatatan streak).
- **Kebutuhan Non-Fungsional (NFR)**:
  - NFR-01 (Security): Proteksi endpoint privat dengan validasi Bearer Token JWT; hashing password dengan salt `bcrypt`.
  - NFR-02 (Performance): Waktu respons API rata-rata $\le 200\text{ ms}$ pada beban normal.
  - NFR-03 (Data Integrity): Validasi ketat schema payload incoming request via Zod.
- **Analisis Risiko (Minimal 3 Risiko)**:
  1. *Risiko 1 (Keamanan)*: Manipulasi JWT Token / Token Expiry Failure $\rightarrow$ Akses ilegal ke data profil atau submit jawaban palsu.
  2. *Risiko 2 (Kinerja & Ketersediaan)*: Lonjakan traffic (*spike*) pada endpoint `submit assessment` $\rightarrow$ Beban query transaksi database tinggi yang memicu request timeout.
  3. *Risiko 3 (Integritas Data)*: *Race condition* pada endpoint update Daily Mission streak $\rightarrow$ Inkonsistensi perhitungan streak harian pengguna.

---

### Soal 2: Test Plan dan Perancangan Test Case (Bobot 25%)
- **Test Plan mencakup**:
  - *Tujuan*: Memverifikasi kebenaran fungsional API, integritas validasi Zod, ketahanan sistem di bawah beban, dan kepatuhan standar keamanan data.
  - *Ruang Lingkup*: In-Scope (Auth API, Skill Assessment API, Career Roadmap API, Daily Mission API, Performance & Security); Out-of-Scope (UI/UX Frontend, third-party Google/GitHub server latency).
  - *Strategi*: Kombinasi Black-Box Testing (Functional manual + automated) dan White/Grey-Box Testing (verifikasi schema DB & middleware).
  - *Prioritas*: P1 (Critical - Auth & Assessment Score Submission), P2 (Major - Daily Mission & Roadmap), P3 (Minor - Trending Skills & Docs).
- **Rancangan Test Case (Minimal 8 test case, dirancang 10–12 test case)**:
  - Menggunakan teknik:
    1. **Equivalence Partitioning (EP)**:
       - Input format email valid vs invalid format.
       - Password valid ($\ge 6$ karakter) vs invalid ($< 6$ karakter).
       - Assessment answer option ($0 \dots 3$ valid, integer negatif / $> 3$ invalid).
    2. **Boundary Value Analysis (BVA)**:
       - Panjang password: 5 karakter (invalid), 6 karakter (valid batas bawah), 7 karakter (valid nominal).
       - Skor assessment boundary: 0 (semua salah), 100 (semua benar).
       - Payload submission boundary: array kosong `[]`, array 1 item, array 10 item (lengkap).
  - Format Tabel Test Case:
    `[Test Case ID] | [Module] | [Test Scenario] | [Test Technique] | [Precondition] | [Test Steps & Payload] | [Expected Result] | [Priority]`

---

### Soal 3: Pengujian Perangkat Lunak (Functional, Non-Functional, Automated) (Bobot 30%)
- **3.1 Functional Testing (Manual & Automated)**:
  - Eksekusi skenario uji pada endpoint:
    - `POST /api/auth/register` & `POST /api/auth/login`
    - `GET /api/skill-assessment/questions?role=...`
    - `POST /api/skill-assessment/submit`
    - `GET /api/career-roadmap`
    - `GET /api/daily-mission/roadmap/:roleId`, `GET /api/daily-mission/tasks/:roadmapLevelId`, `GET /api/daily-mission/task/:taskId`, `POST /api/daily-mission/task/:taskId/draft`, dan `POST /api/daily-mission/task/:taskId/submit`
- **3.2 Automated Testing**:
  - Implementasi automated test script menggunakan **Jest + Supertest**.
  - Menguji alur end-to-end: Registrasi user uji baru $\rightarrow$ Login & extract token $\rightarrow$ Fetch questions $\rightarrow$ Submit answers dengan payload valid & invalid.
- **3.3 Non-Functional Testing (2 Jenis)**:
  - **Jenis 1: Performance Testing**:
    - Menggunakan tool beban (**k6** atau **autocannon**).
    - Metrik yang diukur: Latensi rata-rata, Latensi p95, Maximum Response Time, Request per Second (RPS), Error Rate.
  - **Jenis 2: Security Testing**:
    - Pengujian autentikasi & autorisasi (mengakses endpoint terproteksi tanpa Bearer Token, token kadaluarsa, token tidak valid).
    - Uji SQL Injection & Malformed JSON pada payload Zod.
    - Audit ketergantungan paket via `npm audit`.
- **3.4 Evidence Pengujian**:
  - Simpan rekaman log console, screenshot Postman/cURL, dan hasil test runner otomatis.

---

### Soal 4: Evaluasi dan Pelaporan Hasil Pengujian (Bobot 30%)
- **4.1 Analisis Hasil & Defect Logging**:
  - Membuat tabel Bug/Defect Report dengan format:
    `Defect ID | Modul | Deskripsi Bug | Langkah Reproduksi | Expected Result | Actual Result | Severity (Critical/Major/Moderate/Minor) | Status`
- **4.2 Perhitungan Metrik Pengujian**:
  - **Test Pass Rate**:
    $$\text{Pass Rate} = \left( \frac{\text{Passed Test Cases}}{\text{Total Test Cases Executed}} \right) \times 100\%$$
  - **Defect Density**:
    $$\text{Defect Density} = \frac{\text{Total Defects Ditemukan}}{\text{Jumlah Modul / Endpoint Diuji}}$$
  - **Defect Severity Distribution**:
    Persentase defect per tingkat keparahan (Critical vs Major vs Minor).
- **4.3 Kesimpulan & Keputusan Rilis**:
  - Sintesis kualitas kode, stabilitas backend, dan ketahanan terhadap *edge cases*.
  - Rekomendasi perbaikan (misal: penambahan rate-limiting middleware, pengetatan sanitasi error message, penambahan database connection pooling).
  - Keputusan kelayakan rilis formal: **Go**, **Conditional Go**, atau **No-Go** berdasarkan batas toleransi defect kritis.

---

## 5. Timeline & Roadmap Pengerjaan Tim

| Fase | Durasi Est. | PIC Utama | Output |
| :--- | :--- | :--- | :--- |
| **Fase 1: Analisis & Test Planning** | Sesi 1 | Mahasiswa 1 | Dokumen Identifikasi Sistem, FR/NFR, Risk Matrix, dan Test Plan. |
| **Fase 2: Perancangan Test Case** | Sesi 1–2 | Mahasiswa 1 & 2 | Matriks Test Case lengkap (EP, BVA, Positif, Negatif, Batas). |
| **Fase 3: Setup & Automated Test Scripting** | Sesi 2 | Mahasiswa 2 | Test runner Jest/Supertest siap eksekusi. |
| **Fase 4: Eksekusi Functional & Non-Functional Test** | Sesi 2–3 | Mahasiswa 2 & 3 | Log eksekusi, screenshot evidence, laporan k6/autocannon. |
| **Fase 5: Defect Logging & Metrik Evaluasi** | Sesi 3 | Mahasiswa 3 | Tabel defect, perhitungan Pass Rate & Defect Density. |
| **Fase 6: Finalisasi Laporan UAS & Rekomendasi Rilis** | Sesi 4 | Seluruh Tim (M1, M2, M3) | Laporan Lengkap UAS STQA (Word/PDF) sesuai rubrik nilai 100%. |

---

## 6. Verification Plan

### Automated Tests
- Menjalankan test suite terintegrasi:
  ```bash
  npm test
  # atau
  npx jest --verbose
  ```
- Menjalankan performance stress test:
  ```bash
  k6 run tests/performance/load-test.js
  # atau autocannon
  npx autocannon -c 50 -d 10 http://localhost:3000/api/trending-skills
  ```

### Manual Verification
- Verifikasi manual status code HTTP (200, 201, 400, 401, 404, 500) pada Postman / Swagger UI (`http://localhost:3000/api/docs`).
- Verifikasi tangkapan layar bukti (*evidence*) terarsip rapi dengan penomoran yang sesuai dengan Test Case ID.
