# YavuzNet — Cloud Hosting & Virtual Server E-Commerce Platform

Course project for **Web Design and Programming** (İstanbul Topkapı University, Department of Computer Engineering).

**GitHub Repository:** https://github.com/yavuzkrc69/YavuzNet

## Folder Structure

```text
YavuzNet_Project/
├── YavuzNet_Project_Report.pdf
├── README.md
└── SourceCode/
    ├── frontend/    # React 19 + Vite + Material UI
    ├── backend/     # Java 17 + Spring Boot 4.2 + Spring Security + Firebase Admin SDK
    └── database/    # PostgreSQL backup (cloudhostdb_backup.dump)
```

## How to Run Locally

### 1. Restore PostgreSQL Database
Create a PostgreSQL database named `cloudhostdb` and restore the backup:

```powershell
pg_restore -U postgres -h localhost -p 5432 -d cloudhostdb -c SourceCode/database/cloudhostdb_backup.dump
```

Database credentials can be adjusted in `SourceCode/backend/src/main/resources/application.properties`.

### 2. Configure Firebase Service Account (Back-End)
For security reasons, the real Firebase Admin SDK private key (`firebase-service-account.json`) is **not included** in this public GitHub repository (it is included directly in the private ALMS submission ZIP so the instructor can run the project without extra setup).

1. Copy `SourceCode/backend/src/main/resources/firebase-service-account.example.json` to `SourceCode/backend/src/main/resources/firebase-service-account.json`.
2. Fill in your Firebase project's service account credentials (from *Firebase Console → Project Settings → Service Accounts → Generate new private key*).

### 3. Run the Back-End (Port 8080)
```powershell
cd SourceCode/backend
.\mvnw.cmd spring-boot:run
```

### 4. Run the Front-End (Port 5173)
```powershell
cd SourceCode/frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
