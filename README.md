# AdZU Registrar Document Archiving System

An offline desktop application for the Ateneo de Zamboanga University Registrar's Office to digitize, organize, archive, and retrieve student records. The application is built with Electron, React, TypeScript, and SQLite.

## Download

Download the Windows installer from the [v1.1.1 GitHub Release](https://github.com/co240038/registrar-document-archiving-management-system/releases/tag/v1.1.1).

Read the [system documentation](docs/Registrar%20Archiving%20System%20Documentation.pdf) for additional information.

## Features

- Manage student records, documents, folders, and document types.
- Import and scan documents, then search and retrieve them from the archive.
- Use role-based Admin and Staff accounts, with activity logging and configurable permissions.
- Back up and restore the local database and archive.
- Run offline as a Windows desktop application.

## Run from source

### Requirements

- Windows
- Node.js 18 or later (npm 9 or later)

### Setup

```bash
npm install
npx @electron/rebuild -f -w better-sqlite3
npm run dev
```

To build a Windows installer from source:

```bash
npm run build:win
```

The generated installer is written to `release/`. Build output and dependencies are excluded from Git.

## Default test accounts

The application creates these accounts on first launch:

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Staff | `user` | `user123` |

These are development and testing credentials. Change them before using the application with real records.

## Project team

**Team Archivo Six**

- AQUINO, ANGELA H.
- CONCEPCION, DON CEDRICK E.
- LAO, KENNETT DAVID B.
- LU, SHARIF UMAR R.
- MASILLAM, SHABIB AHMAD H.
- YU, MARIA BEA THERESE R.

© 2026 Archivo Six. All rights reserved.
