import express from 'express';
import { query } from '../db.js';

const router = express.Router();

// GET /api/appendixes - Get all appendixes
router.get('/', async (req, res, next) => {
  try {
    const sql = `
      SELECT 
        a.APPENDIXID,
        a.ENGLISHAPPENDIX,
        a.FRENCHAPPENDIX,
        a.ARABICAPPENDIX,
        a.APPENDIXORDER,
        COUNT(t.TERMID) as termCount
      FROM appendix a
      LEFT JOIN term t ON a.APPENDIXID = t.APPENDIXID
      GROUP BY a.APPENDIXID
      ORDER BY a.APPENDIXORDER, a.ENGLISHAPPENDIX
    `;

    const appendixes = await query(sql);
    res.json(appendixes);
  } catch (error) {
    next(error);
  }
});

// GET /api/appendixes/:id - Get single appendix with its terms
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 20, letter, language = 'ENGLISH' } = req.query;

    // Get appendix info
    const appendixSql = 'SELECT * FROM appendix WHERE APPENDIXID = ?';
    const appendixResult = await query(appendixSql, [id]);

    if (appendixResult.length === 0) {
      return res.status(404).json({ error: 'Appendix not found' });
    }

    const appendix = appendixResult[0];

    // Get terms in this appendix with pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [id];
    let whereClause = 'WHERE t.APPENDIXID = ?';

    // Filter by letter if provided
    if (letter) {
      const langColumn = language.toUpperCase();
      const validColumns = ['ENGLISH', 'FRENCH', 'ARABIC'];
      if (validColumns.includes(langColumn)) {
        whereClause += ' AND t.' + langColumn + ' LIKE ?';
        params.push(letter + '%');
      }
    }

    // Get total count
    const countSql = 'SELECT COUNT(*) as total FROM term t ' + whereClause;
    const countResult = await query(countSql, params);
    const total = countResult[0].total;

    // Get terms
    const langColumn = language.toUpperCase();
    const validColumns = ['ENGLISH', 'FRENCH', 'ARABIC'];
    const sortColumn = validColumns.includes(langColumn) ? langColumn : 'ENGLISH';

    const termsSql = `
      SELECT 
        t.TERMID,
        t.ENGLISH,
        t.FRENCH,
        t.ARABIC,
        t.ENGLISHDEFINITION,
        t.FRENCHDEFINITION,
        t.ARABICDEFINITION,
        t.ENGLISHACRONYM,
        t.FRENCHACRONYM,
        t.ARABICACRONYM,
        t.ENGLISHSOCALLED,
        t.FRENCHSOCALLED,
        t.ARABICSOCALLED
      FROM term t
      ${whereClause}
      ORDER BY t.${sortColumn}
      LIMIT ? OFFSET ?
    `;

    params.push(parseInt(limit), offset);
    const terms = await query(termsSql, params);

    res.json({
      ...appendix,
      terms,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/appendixes/:id/browse - Get letter counts for an appendix
router.get('/:id/browse', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { language = 'ENGLISH' } = req.query;

    const langColumn = language.toUpperCase();
    const validColumns = ['ENGLISH', 'FRENCH', 'ARABIC'];
    if (!validColumns.includes(langColumn)) {
      return res.status(400).json({ error: 'Invalid language' });
    }

    const sql = `
      SELECT 
        UPPER(LEFT(${langColumn}, 1)) as letter,
        COUNT(*) as count
      FROM term
      WHERE APPENDIXID = ?
        AND ${langColumn} IS NOT NULL 
        AND ${langColumn} != ''
      GROUP BY UPPER(LEFT(${langColumn}, 1))
      ORDER BY letter
    `;

    const results = await query(sql, [id]);
    res.json(results);
  } catch (error) {
    next(error);
  }
});

// POST /api/appendixes - Create new appendix
router.post('/', async (req, res, next) => {
  try {
    const { ENGLISHAPPENDIX, FRENCHAPPENDIX, ARABICAPPENDIX, APPENDIXORDER } = req.body;

    if (!ENGLISHAPPENDIX) {
      return res.status(400).json({ error: 'English appendix name is required' });
    }

    const sql = `
      INSERT INTO appendix (ENGLISHAPPENDIX, FRENCHAPPENDIX, ARABICAPPENDIX, APPENDIXORDER)
      VALUES (?, ?, ?, ?)
    `;

    const params = [
      ENGLISHAPPENDIX,
      FRENCHAPPENDIX || null,
      ARABICAPPENDIX || null,
      APPENDIXORDER || 0
    ];

    const result = await query(sql, params);

    res.status(201).json({
      message: 'Appendix created successfully',
      APPENDIXID: result.insertId,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/appendixes/:id - Update appendix
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ENGLISHAPPENDIX, FRENCHAPPENDIX, ARABICAPPENDIX, APPENDIXORDER } = req.body;

    const sql = `
      UPDATE appendix 
      SET ENGLISHAPPENDIX = ?, FRENCHAPPENDIX = ?, ARABICAPPENDIX = ?, APPENDIXORDER = ?
      WHERE APPENDIXID = ?
    `;

    const params = [
      ENGLISHAPPENDIX || null,
      FRENCHAPPENDIX || null,
      ARABICAPPENDIX || null,
      APPENDIXORDER || 0,
      id
    ];

    const result = await query(sql, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Appendix not found' });
    }

    res.json({ message: 'Appendix updated successfully' });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/appendixes/:id - Delete appendix
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if appendix has terms
    const checkSql = 'SELECT COUNT(*) as count FROM term WHERE APPENDIXID = ?';
    const checkResult = await query(checkSql, [id]);

    if (checkResult[0].count > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete appendix with existing terms. Remove or reassign terms first.',
        termCount: checkResult[0].count
      });
    }

    const result = await query('DELETE FROM appendix WHERE APPENDIXID = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Appendix not found' });
    }

    res.json({ message: 'Appendix deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
