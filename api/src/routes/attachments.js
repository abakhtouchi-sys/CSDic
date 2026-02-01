import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { query } from '../db.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/attachments';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'attachment-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/svg+xml',
      'application/pdf',
      'audio/mpeg',
      'audio/wav',
      'video/mp4',
      'video/webm'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed: images, PDF, audio, video'));
    }
  }
});

// GET /api/attachments - Get all attachments
router.get('/', async (req, res, next) => {
  try {
    const { termId } = req.query;
    
    let sql = `
      SELECT 
        a.ATTACHEDID,
        a.TERMID,
        a.ATTACHEDDATA,
        a.ATTACHEDTYPE,
        t.ENGLISH as TERM_ENGLISH,
        t.FRENCH as TERM_FRENCH,
        t.ARABIC as TERM_ARABIC
      FROM attached a
      LEFT JOIN term t ON a.TERMID = t.TERMID
    `;
    
    const params = [];
    
    if (termId) {
      sql += ' WHERE a.TERMID = ?';
      params.push(termId);
    }
    
    sql += ' ORDER BY a.ATTACHEDID DESC';
    
    const attachments = await query(sql, params);
    res.json(attachments);
  } catch (error) {
    next(error);
  }
});

// GET /api/attachments/:id - Get single attachment
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const sql = `
      SELECT 
        a.ATTACHEDID,
        a.TERMID,
        a.ATTACHEDDATA,
        a.ATTACHEDTYPE,
        t.ENGLISH as TERM_ENGLISH,
        t.FRENCH as TERM_FRENCH,
        t.ARABIC as TERM_ARABIC
      FROM attached a
      LEFT JOIN term t ON a.TERMID = t.TERMID
      WHERE a.ATTACHEDID = ?
    `;
    
    const result = await query(sql, [id]);
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Attachment not found' });
    }
    
    res.json(result[0]);
  } catch (error) {
    next(error);
  }
});

// POST /api/attachments - Create attachment with file upload
router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    const { termId, type } = req.body;
    
    if (!termId) {
      return res.status(400).json({ error: 'Term ID is required' });
    }
    
    // Check if term exists
    const termCheck = await query('SELECT TERMID FROM term WHERE TERMID = ?', [termId]);
    if (termCheck.length === 0) {
      return res.status(404).json({ error: 'Term not found' });
    }
    
    let attachedData;
    let attachedType = type;
    
    if (req.file) {
      // File was uploaded
      attachedData = '/uploads/attachments/' + req.file.filename;
      
      // Determine type from mimetype if not provided
      if (!attachedType) {
        if (req.file.mimetype.startsWith('image/')) {
          attachedType = 'image';
        } else if (req.file.mimetype.startsWith('audio/')) {
          attachedType = 'audio';
        } else if (req.file.mimetype.startsWith('video/')) {
          attachedType = 'video';
        } else if (req.file.mimetype === 'application/pdf') {
          attachedType = 'pdf';
        } else {
          attachedType = 'file';
        }
      }
    } else if (req.body.url) {
      // URL was provided
      attachedData = req.body.url;
      attachedType = type || 'link';
    } else {
      return res.status(400).json({ error: 'File or URL is required' });
    }
    
    const sql = `
      INSERT INTO attached (TERMID, ATTACHEDDATA, ATTACHEDTYPE)
      VALUES (?, ?, ?)
    `;
    
    const result = await query(sql, [termId, attachedData, attachedType]);
    
    res.status(201).json({
      message: 'Attachment created successfully',
      ATTACHEDID: result.insertId,
      ATTACHEDDATA: attachedData,
      ATTACHEDTYPE: attachedType
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/attachments/:id - Update attachment
router.put('/:id', upload.single('file'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type } = req.body;
    
    // Get existing attachment
    const existing = await query('SELECT * FROM attached WHERE ATTACHEDID = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Attachment not found' });
    }
    
    let attachedData = existing[0].ATTACHEDDATA;
    let attachedType = type || existing[0].ATTACHEDTYPE;
    
    if (req.file) {
      // Delete old file if it exists
      if (existing[0].ATTACHEDDATA && existing[0].ATTACHEDDATA.startsWith('/uploads/')) {
        const oldPath = '.' + existing[0].ATTACHEDDATA;
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      
      attachedData = '/uploads/attachments/' + req.file.filename;
      
      // Determine type from mimetype if not provided
      if (!type) {
        if (req.file.mimetype.startsWith('image/')) {
          attachedType = 'image';
        } else if (req.file.mimetype.startsWith('audio/')) {
          attachedType = 'audio';
        } else if (req.file.mimetype.startsWith('video/')) {
          attachedType = 'video';
        } else if (req.file.mimetype === 'application/pdf') {
          attachedType = 'pdf';
        } else {
          attachedType = 'file';
        }
      }
    } else if (req.body.url) {
      attachedData = req.body.url;
      attachedType = type || 'link';
    }
    
    const sql = `
      UPDATE attached 
      SET ATTACHEDDATA = ?, ATTACHEDTYPE = ?
      WHERE ATTACHEDID = ?
    `;
    
    await query(sql, [attachedData, attachedType, id]);
    
    res.json({
      message: 'Attachment updated successfully',
      ATTACHEDDATA: attachedData,
      ATTACHEDTYPE: attachedType
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/attachments/:id - Delete attachment
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Get attachment to delete file
    const existing = await query('SELECT * FROM attached WHERE ATTACHEDID = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Attachment not found' });
    }
    
    // Delete file if it exists
    if (existing[0].ATTACHEDDATA && existing[0].ATTACHEDDATA.startsWith('/uploads/')) {
      const filePath = '.' + existing[0].ATTACHEDDATA;
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    await query('DELETE FROM attached WHERE ATTACHEDID = ?', [id]);
    
    res.json({ message: 'Attachment deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
