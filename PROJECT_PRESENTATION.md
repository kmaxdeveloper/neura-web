# Neura Ecosystem (UniFace + Neura Web) — Taqdimot Uchun Loyiha Hujjati

> Ushbu hujjat **Neura Ecosystem** platformasi (`UniFace` backend va `neura-web` frontend) asosida **PPTX taqdimot** tayyorlash uchun tuzildi.

---

## Slayd 1: Sarlavha (Title Slide)
* **Loyiha nomi:** **Neura Ecosystem** (`UniFace` + `Neura Web`)
* **Qisqacha ta'rif:** Universitet va ta'lim muassasalari uchun dars jadvalini optimallashtirish, QR-davomat, LMS, AI baholash va gamifikatsiyani birlashtirgan yagona raqamli boshqaruv platformasi.
* **Produktiv domenlar:**
  * Web interfeys: `https://timora.uz`
  * Backend API: `https://api.timora.uz`

---

## Slayd 2: Muammo va Yechim
* **Muammo:**
  * Dars jadvallarini qo'lda tuzishda auditoriya, o'qituvchi va guruh to'qnashuvlari.
  * An'anaviy davomatning sekinligi va shaffof emasligi.
  * Ta'lim jarayoni (jadval, topshiriqlar, baholash, bildirishnomalar) tarqoq tizimlarda yuritilishi.
* **Yechim (Neura Ecosystem):**
  * **Matrix Solver** — dars jadvalini cheklovlar asosida avtomatik hisoblash.
  * **Real-vaqt QR Davomat** — WebSocket (`STOMP`) va `ZXing` QR kodlar orqali tezkor nazorat.
  * **Yagona LMS va Mizan AI** — topshiriqlar, testlar, materiallar, baholash daftarchasi va Gemini AI tahlili.
  * **Iris Gamifikatsiya** — talabalar faolligi uchun ballar, darajalar, Leaderboard va Arcade o'yinlari.

---

## Slayd 3: Tizim Arxitekturasi (High-Level Architecture)
* **Frontend (`neura-web`):**
  * Single Page Application (SPA): **React 19 + TypeScript + Vite 8 + Tailwind CSS v4**
  * Real-vaqt aloqasi: `sockjs-client` + `stompjs`
  * API mijoz: `axios` (JWT Bearer token interceptor bilan)
* **Backend (`UniFace` — Multi-module Gradle loyihasi):**
  * Framework: **Spring Boot 3.2.2 + Kotlin 1.9.22**
  * Modullar:
    * `:core` — Entity, DTO, Repository va umumiy domen modellari
    * `:Matrix` — Dars jadvali optimallashtirish (Timefold Solver)
    * `:MizanAi` — Gemini API asosidagi AI baholash moduli
    * `:Iris` — Gamifikatsiya va o'yinlar (ball, daraja) moduli
    * Asosiy ilova — REST API, Security, WebSocket, AOP Logging, Excel Import
* **Ma'lumotlar bazasi:** **PostgreSQL 15** (Docker konteynerida `postgres_data` persistent volume bilan)

---

## Slayd 4: Foydalanuvchi Rollari va Imkoniyatlar
Tizimda **JWT + Role-Based Access Control (RBAC)** asosida 3 ta asosiy panel mavjud:

1. **Administrator (`ROLE_ADMIN` — Cyan mavzu):**
   * **Boshqaruv Markazi (`/admin/dashboard`)**
   * **Kadrlar va Talabalar (`/admin/management`):** O'qituvchilar, Talabalar, Guruhlar, Patoklar CRUD.
   * **Akademik Tuzilma (`/admin/structure`):** O'quv rejasi (Curriculum), Fanlar, Mavzular, Xonalar, Fakultetlar, Kafedralar, Binolar CRUD.
   * **Ma'lumotlar Importi (`/admin/import`):** Excel (`.xlsx` — Apache POI) orqali fakultet, kafedra, bino, xona, fan, o'qituvchi, talaba va darslarni ommaviy yuklash.
   * **Matrix Solver (`/admin/matrix`):** Avtomatik dars jadvali generatsiyasi va monitoringi.
   * **Tizim Loglari (`/admin/logs`):** AOP (`LoggingAspect`) orqali barcha harakatlar auditi.

2. **O'qituvchi (`ROLE_TEACHER` — Purple mavzu):**
   * Shaxsiy dars jadvali va profil (`/teacher/schedule`, `/teacher/profile`)
   * Real-vaqt QR davomat sessiyasi (`/teacher/qr-session/:lessonId`)
   * Fan sillabusi va mavzulari (`/teacher/syllabus/:subjectId`)
   * **Teacher LMS Hub (`/teacher/lms`):** Materiallar yuklash, topshiriqlar yaratish va baholash, testlar (Quiz) tuzish, baholash daftarchasi (Gradebook), e'lonlar.
   * **Mizan AI (`/teacher/mizan`):** Ishlarni AI yordamida tahlil qilish.

3. **Talaba (`ROLE_STUDENT` — Emerald mavzu):**
   * Shaxsiy profil va statistika (`/student/dashboard`)
   * Dars jadvali (`/student/timetable`) va Davomat tarixi (`/student/attendance`)
   * **Student LMS Hub (`/student/lms`):** Materiallarni yuklab olish, topshiriq yuborish, test topshirish, baholarni ko'rish.
   * **Iris & Arcade (`/student/leaderboard`, `/student/arcade`):** Ballar, darajalar va mini-o'yinlar (2048, Snake, Memory, Basketball).

---

## Slayd 5: Asosiy Texnik Yechimlar
* **Avtomatik Akkaunt Generatsiyasi (Talabalar uchun):**
  * Talaba ro'yxatdan o'tkazilganda (`POST /api/v1/admin/student/register`) yoki Exceldan import qilinganda `username` (F.I.SH. asosida transliteratsiya qilingan, unikal va ixcham) hamda **maksimal 8 belgili** xavfsiz parol avtomatik yaratiladi.
  * Talaba rasmi ixtiyoriy (`multipart/form-data`).
  * Yaratilgan login/parol admin panelda bir marta bosish bilan nusxalanadigan oynada ko'rsatiladi.
* **AOP Audit & Monitoring:**
  * `@Loggable` annotatsiyasi va `LoggingAspect` barcha muhim amallarni (`USER_LOGIN`, `CREATE_STUDENT`, `CREATE_TEACHER`, `UPDATE_TEACHER` va h.k.) IP manzil, rol, vaqt va holati bilan `system_logs` jadvaliga yozadi.
* **Ko'p tillilik va Moslashuvchan UI:**
  * **3 til:** O'zbek (`UZ`), Rus (`RU`), Ingliz (`EN`) (`LanguageContext`).
  * **Mavzu:** Dark / Light rejimlar.

---

## Slayd 6: Texnologiyalar Steki (Tech Stack)
| Qatlam | Texnologiyalar |
|---|---|
| **Frontend** | React 19, TypeScript 5.9, Vite 8, Tailwind CSS v4, React Router v7, Axios, Lucide Icons, SockJS + STOMP |
| **Backend** | Kotlin 1.9, Spring Boot 3.2, Spring Security, JWT (`jjwt 0.11.5`), Spring Data JPA, Spring AOP, WebFlux |
| **AI & Solver** | Gemini API (`MizanAi`), Timefold Solver (`Matrix`), ZXing QR (`3.5.2`), Apache POI (Excel) |
| **Database** | PostgreSQL 15 (Hibernate `ddl-auto=update`) |
| **DevOps & Hosting** | Oracle Cloud (Ubuntu + Nginx + Certbot SSL), Docker & Docker Compose, GitHub Actions CI/CD |

---

## Slayd 7: CI/CD va Infratuzilma (Deployment)
* **Frontend CI/CD (`neura-web`):**
  * `master` branchga push → GitHub Actions (`Node 20`) da `npm ci` va `npm run build` → `scp-action` orqali Oracle Cloud (`/var/www/neura`) ga yuklash → Nginx reload.
* **Backend CI/CD (`UniFace`):**
  * `master` branchga push → GitHub Actions (`JDK 17`) da `./gradlew bootJar -x test` → tayyor JAR faylni serverga yuklash → `docker compose up -d --build --no-deps app` (PostgreSQL bazasiga tegmasdan faqat backend konteynerini yangilash).
* **Tarmoq va Xavfsizlik:**
  * Nginx reverse proxy + Certbot SSL (`timora.uz`, `api.timora.uz`).
  * Parollar BCrypt bilan shifrlanadi, API so'rovlari JWT token bilan himoyalangan.

---

## Slayd 8: Xulosa va Kelajakdagi Rejalar
* **Erishilgan natija:** Ta'lim jarayonining ma'muriy, o'quv, nazorat va rag'batlantirish qismlarini bitta ekotizimga birlashtirgan to'liq ishlaydigan MVP/produktiv platforma.
* **Keyingi bosqichlar:**
  * Yuzni aniqlash (Face Recognition) integratsiyasini kengaytirish.
  * Mobil ilova va Telegram bot xabarnomalarini chuqurlashtirish.
  * Kengaytirilgan tahliliy hisobotlar va AI tavsiyalar.
