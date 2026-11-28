# AdZU Registrar Document Archiving System

An offline-first Windows desktop application for the Ateneo de Zamboanga University Registrar's Office to organize student records, import or scan documents, and search the local archive. It is built with Electron, React, TypeScript, and SQLite.

## Download and documentation

The current release is **v1.1.1**. Download the [Windows installer](https://github.com/co240038/registrar-document-archiving-management-system/releases/download/v1.1.1/AdZU.Registrar.Archive.Setup.1.1.1.exe) or view the [release notes and assets](https://github.com/co240038/registrar-document-archiving-management-system/releases/tag/v1.1.1).

For requirements, workflows, and interface design, see the [system documentation](docs/Registrar%20Archiving%20System%20Documentation.pdf).

> **Screenshots:** No verified application captures are published in this repository yet. The system documentation contains the interface design reference.

## Features

- Manage student records, document types, folders, and archived files.
- Import files or scan documents, add student and academic-year details, then search and retrieve records.
- Use role-based Admin and Staff accounts, permissions, activity logging, and recycle-bin recovery.
- Back up and restore the local database and archive.
- Work offline; database and archive files are stored locally on the computer.

## Run from source

### Requirements

- Windows for the desktop application and Windows installer.
- Node.js 22.x and npm (included with Node.js).
- Git to clone the repository.

### Setup

```bash
git clone https://github.com/co240038/registrar-document-archiving-management-system.git
cd registrar-document-archiving-management-system
npm ci
npm run rebuild
npm run dev
```

`npm run dev` starts the Vite development server and opens the Electron desktop window. Run the app through that window; opening the Vite URL in a regular browser does not provide the desktop bridge used for saving and other native features.

### Checks and build

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Vitest is configured, but this repository currently has no test files; `npm test` therefore reports no tests and exits successfully. `npm run build` checks TypeScript and creates the renderer build in `dist/`.

The GitHub Actions workflow runs these source checks and the renderer build. It skips dependency lifecycle scripts, so it does not build the native SQLite addon or package the Electron application.

To package a Windows installer:

```bash
npm run build:win
```

The installer is written to `release/`. Build output and dependencies are excluded from Git.

## First-run accounts

On a new local database, the application creates these accounts:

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
