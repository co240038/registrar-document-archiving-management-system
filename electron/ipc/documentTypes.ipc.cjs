// documentTypes:* handlers (moved verbatim from main.cjs in phase 1b).
const { ipcMain } = require('electron');
const { getDb } = require('../db/connection.cjs');
const { hasPermission } = require('../services/authz.cjs');


// Document Types
ipcMain.handle('documentTypes:getAll', async () => {
  try {
    const types = getDb().prepare('SELECT * FROM document_types ORDER BY name').all();
    return { success: true, types };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('documentTypes:create', async (event, { name, userId }) => {
  try {
    // F1: admins always pass; staff need the "Can add document types" switch.
    if (!await hasPermission(userId, 'add_document_types')) {
      return { success: false, error: 'Permission denied. Ask an administrator to grant "Can add document types".' };
    }

    const trimmedName = typeof name === 'string' ? name.trim() : '';
    if (!trimmedName) {
      return { success: false, error: 'Enter a document type name.' };
    }
    const existing = getDb().prepare('SELECT id FROM document_types WHERE LOWER(name) = LOWER(?)').get(trimmedName);
    if (existing) {
      return { success: false, error: 'That document type already exists.' };
    }

    const result = getDb().prepare('INSERT INTO document_types (name) VALUES (?)').run(trimmedName);
    
    // Log activity
    getDb().prepare('INSERT INTO activity_logs (user_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)')
      .run(userId, 'document_type_created', 'document_type', result.lastInsertRowid, `Created document type: ${trimmedName}`);

    return { success: true, id: result.lastInsertRowid };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('documentTypes:delete', async (event, { id, userId }) => {
  try {
    // F1: admins always pass; staff need the delete_document_types switch.
    if (!await hasPermission(userId, 'delete_document_types')) {
      return { success: false, error: 'Permission denied. You do not have permission to delete document types.' };
    }

    // Check if any documents use this type
    const docCount = getDb().prepare('SELECT COUNT(*) as count FROM documents WHERE document_type_id = ?').get(id);
    if (docCount.count > 0) {
      return { success: false, error: `Cannot delete document type with ${docCount.count} document(s) using it.` };
    }

    getDb().prepare('DELETE FROM document_types WHERE id = ?').run(id);
    
    // Log activity
    getDb().prepare('INSERT INTO activity_logs (user_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)')
      .run(userId, 'document_type_deleted', 'document_type', id, 'Deleted document type');

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
