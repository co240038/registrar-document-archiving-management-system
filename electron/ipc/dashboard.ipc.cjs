// dashboard:* handlers (moved verbatim from main.cjs in phase 1b).
const { ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');
const { getDb } = require('../db/connection.cjs');
const { userDataPath } = require('../paths.cjs');

// Restoring a backup replaces the whole SQLite file, so the last-backup date
// has to live beside the database rather than inside it.
const BACKUP_META_PATH = path.join(userDataPath, 'backup-meta.json');

// Same column set as documents:search so rows can be handed straight to
// DocumentViewerModal. Students and users are LEFT joined: accounts are
// hard-deleted, and a document must still open after its creator or student
// link is gone.
const RECENT_DOCUMENTS_SQL = `
  SELECT
    d.*,
    s.student_id AS student_number, s.first_name, s.last_name, s.middle_name,
    s.school_year, s.program_level,
    dt.name as document_type,
    COALESCE(d.created_by_name, u.username, 'Deleted User') as created_by_name
  FROM documents d
  LEFT JOIN students s ON d.student_id = s.id
  JOIN document_types dt ON d.document_type_id = dt.id
  LEFT JOIN users u ON d.created_by = u.id
  WHERE d.deleted_at IS NULL
  ORDER BY d.created_at DESC
  LIMIT 10
`;

// The metadata file survives a restore; the activity log is only the fallback
// for installs that made their last backup before this file existed.
function readLastBackupAt() {
  try {
    const meta = JSON.parse(fs.readFileSync(BACKUP_META_PATH, 'utf8'));
    if (typeof meta.lastBackupAt === 'string' && meta.lastBackupAt.trim() !== '') {
      return meta.lastBackupAt;
    }
  } catch {
    // Missing or unreadable — fall through to the activity log.
  }
  try {
    const row = getDb().prepare(
      "SELECT MAX(created_at) AS last_backup_at FROM activity_logs WHERE action = 'backup_created'"
    ).get();
    return row && row.last_backup_at ? row.last_backup_at : null;
  } catch {
    return null;
  }
}

// Dashboard stats
ipcMain.handle('dashboard:getStats', async () => {
  try {
    const studentsCount = getDb().prepare('SELECT COUNT(*) as count FROM students WHERE deleted_at IS NULL').get();
    const documentsCount = getDb().prepare('SELECT COUNT(*) as count FROM documents WHERE deleted_at IS NULL').get();

    // F2: raw year strings for the range block and the decade chart. The
    // document's own academic year is the primary source; the student's school
    // year is the fallback for rows saved without one. Both look like
    // "1980-1981" or "2024". One entry per document, so the decade chart and
    // the documents total always agree (rows with no year land in "No year").
    const yearRows = getDb().prepare(`
      SELECT COALESCE(doc_academic_year(d.metadata_json), s.school_year) AS year
      FROM documents d
      LEFT JOIN students s ON d.student_id = s.id
      WHERE d.deleted_at IS NULL
    `).all();

    const uploadRows = getDb().prepare(`
      SELECT COALESCE(d.created_by_name, u.username, 'Deleted User') AS staff_name,
             COUNT(*) AS count,
             MAX(d.created_at) AS last_upload_at
      FROM documents d
      LEFT JOIN users u ON d.created_by = u.id
      WHERE d.deleted_at IS NULL
      GROUP BY staff_name
      ORDER BY count DESC, staff_name ASC
    `).all();

    return {
      success: true,
      stats: {
        totalStudents: studentsCount.count,
        totalDocuments: documentsCount.count,
        documentYears: yearRows.map((row) => row.year),
        lastBackupAt: readLastBackupAt(),
        uploadsPerStaff: uploadRows
      }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Lightweight list for the Home page, which is shown to every role.
ipcMain.handle('dashboard:getRecentDocuments', async () => {
  try {
    return {
      success: true,
      documents: getDb().prepare(RECENT_DOCUMENTS_SQL).all()
    };
  } catch (error) {
    return { success: false, error: error.message, documents: [] };
  }
});
