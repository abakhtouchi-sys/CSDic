import express from 'express';
import { query } from '../db.js';

const router = express.Router();

// GET /api/terms - Get all terms with pagination and filtering
router.get('/', async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      appendixId,
      letter,
      language = 'ENGLISH',
      search,
      sortBy = 'ENGLISH',
      sortOrder = 'ASC',
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let whereClause = 'WHERE 1=1';

    // Filter by appendix
    if (appendixId === 'main' || appendixId === undefined || appendixId === '0') {
      whereClause += ' AND (t.APPENDIXID = 0 OR t.APPENDIXID IS NULL)';
    } else if (appendixId && appendixId !== 'all') {
      whereClause += ' AND t.APPENDIXID = ?';
      params.push(parseInt(appendixId));
    }

    // Filter by starting letter
    if (letter) {
      const langColumn = language.toUpperCase();
      const validColumns = ['ENGLISH', 'FRENCH', 'ARABIC'];
      if (validColumns.includes(langColumn)) {
        whereClause += ' AND t.' + langColumn + ' LIKE ?';
        params.push(letter + '%');
      }
    }

    // Search across multiple fields
    if (search) {
      whereClause += ' AND (t.ENGLISH LIKE ? OR t.FRENCH LIKE ? OR t.ARABIC LIKE ? OR t.ENGLISHDEFINITION LIKE ? OR t.FRENCHDEFINITION LIKE ? OR t.ARABICDEFINITION LIKE ? OR t.ENGLISHACRONYM LIKE ? OR t.FRENCHACRONYM LIKE ? OR t.ARABICACRONYM LIKE ? OR t.ENGLISHSOCALLED LIKE ? OR t.FRENCHSOCALLED LIKE ? OR t.ARABICSOCALLED LIKE ?)';
      const searchParam = '%' + search + '%';
      for (let i = 0; i < 12; i++) {
        params.push(searchParam);
      }
    }

    // Validate sort column
    const validSortColumns = ['ENGLISH', 'FRENCH', 'ARABIC', 'TERMID'];
    const sortColumn = validSortColumns.includes(sortBy.toUpperCase()) ? sortBy.toUpperCase() : 'ENGLISH';
    const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    // Get total count
    const countSql = 'SELECT COUNT(*) as total FROM term t ' + whereClause;
    const countResult = await query(countSql, params);
    const total = countResult[0].total;

    // Get paginated results
    const sql = `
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
        t.ARABICSOCALLED,
        t.ENGLISHDEFINITIONNBR,
        t.FRENCHDEFINITIONNBR,
        t.ARABICDEFINITIONNBR,
        t.SYNONYMOF,
        t.APPENDIXID,
        syn.ENGLISH as SYNONYMOF_ENGLISH,
        syn.FRENCH as SYNONYMOF_FRENCH,
        syn.ARABIC as SYNONYMOF_ARABIC,
        a.ENGLISHAPPENDIX,
        a.FRENCHAPPENDIX,
        a.ARABICAPPENDIX
      FROM term t
      LEFT JOIN term syn ON t.SYNONYMOF = syn.TERMID
      LEFT JOIN appendix a ON t.APPENDIXID = a.APPENDIXID
      ${whereClause}
      ORDER BY t.${sortColumn} ${order}
      LIMIT ? OFFSET ?
    `;

    params.push(parseInt(limit), offset);
    const terms = await query(sql, params);

    res.json({
      data: terms,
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

// GET /api/terms/autocomplete - Get terms for autocomplete
router.get('/autocomplete', async (req, res, next) => {
  try {
    const { q, language = 'ENGLISH', limit = 10 } = req.query;

    if (!q || q.length < 1) {
      return res.json([]);
    }

    const langColumn = language.toUpperCase();
    const validColumns = ['ENGLISH', 'FRENCH', 'ARABIC'];
    if (!validColumns.includes(langColumn)) {
      return res.status(400).json({ error: 'Invalid language' });
    }

    const sql = `
      SELECT 
        t.TERMID,
        t.ENGLISH,
        t.FRENCH,
        t.ARABIC,
        t.ENGLISHACRONYM,
        t.FRENCHACRONYM,
        t.ARABICACRONYM,
        t.ENGLISHSOCALLED,
        t.FRENCHSOCALLED,
        t.ARABICSOCALLED,
        t.ENGLISHDEFINITION,
        t.FRENCHDEFINITION,
        t.ARABICDEFINITION,
        t.APPENDIXID
      FROM term t
      WHERE (t.APPENDIXID = 0 OR t.APPENDIXID IS NULL)
        AND (
          t.ENGLISH LIKE ? OR 
          t.FRENCH LIKE ? OR 
          t.ARABIC LIKE ? OR
          t.ENGLISHACRONYM LIKE ? OR
          t.FRENCHACRONYM LIKE ? OR
          t.ARABICACRONYM LIKE ? OR
          t.ENGLISHSOCALLED LIKE ? OR
          t.FRENCHSOCALLED LIKE ? OR
          t.ARABICSOCALLED LIKE ?
        )
      ORDER BY 
        CASE WHEN t.${langColumn} LIKE ? THEN 0 ELSE 1 END,
        t.${langColumn}
      LIMIT ?
    `;

    const searchStart = q + '%';
    const searchContains = '%' + q + '%';
    const params = [
      searchContains, searchContains, searchContains,
      searchContains, searchContains, searchContains,
      searchContains, searchContains, searchContains,
      searchStart,
      parseInt(limit)
    ];

    const results = await query(sql, params);
    res.json(results);
  } catch (error) {
    next(error);
  }
});

// GET /api/terms/browse - Get terms grouped by letter for browsing
router.get('/browse', async (req, res, next) => {
  try {
    const { language = 'ENGLISH', appendixId } = req.query;

    const langColumn = language.toUpperCase();
    const validColumns = ['ENGLISH', 'FRENCH', 'ARABIC'];
    if (!validColumns.includes(langColumn)) {
      return res.status(400).json({ error: 'Invalid language' });
    }

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (appendixId === 'main' || appendixId === undefined || appendixId === '0') {
      whereClause += ' AND (APPENDIXID = 0 OR APPENDIXID IS NULL)';
    } else if (appendixId && appendixId !== 'all') {
      whereClause += ' AND APPENDIXID = ?';
      params.push(parseInt(appendixId));
    }

    const sql = `
      SELECT 
        UPPER(LEFT(${langColumn}, 1)) as letter,
        COUNT(*) as count
      FROM term
      ${whereClause}
        AND ${langColumn} IS NOT NULL 
        AND ${langColumn} != ''
      GROUP BY UPPER(LEFT(${langColumn}, 1))
      ORDER BY letter
    `;

    const results = await query(sql, params);
    res.json(results);
  } catch (error) {
    next(error);
  }
});

// GET /api/terms/:id - Get single term with all relationships
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Get main term
    const termSql = `
      SELECT 
        t.*,
        syn.ENGLISH as SYNONYMOF_ENGLISH,
        syn.FRENCH as SYNONYMOF_FRENCH,
        syn.ARABIC as SYNONYMOF_ARABIC,
        a.ENGLISHAPPENDIX,
        a.FRENCHAPPENDIX,
        a.ARABICAPPENDIX
      FROM term t
      LEFT JOIN term syn ON t.SYNONYMOF = syn.TERMID
      LEFT JOIN appendix a ON t.APPENDIXID = a.APPENDIXID
      WHERE t.TERMID = ?
    `;
    const termResult = await query(termSql, [id]);

    if (termResult.length === 0) {
      return res.status(404).json({ error: 'Term not found' });
    }

    const term = termResult[0];

    // Get See Also relationships
    const seeAlsoSql = `
      SELECT t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC
      FROM seealso sa
      JOIN term t ON sa.SEEALSO = t.TERMID
      WHERE sa.TERMID = ?
    `;
    const seeAlso = await query(seeAlsoSql, [id]);

    // Get Compare To relationships
    const compareToSql = `
      SELECT t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC
      FROM compareto ct
      JOIN term t ON ct.COMPARETO = t.TERMID
      WHERE ct.TERMID = ?
    `;
    const compareTo = await query(compareToSql, [id]);

    // Get Super Topic Of (this term is super topic of...)
    const superTopicOfSql = `
      SELECT t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC
      FROM supertopicof st
      JOIN term t ON st.SUBTOPIC = t.TERMID
      WHERE st.SUPERTOPIC = ?
    `;
    const superTopicOf = await query(superTopicOfSql, [id]);

    // Get Sub Topic Of (this term is sub topic of...)
    const subTopicOfSql = `
      SELECT t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC
      FROM supertopicof st
      JOIN term t ON st.SUPERTOPIC = t.TERMID
      WHERE st.SUBTOPIC = ?
    `;
    const subTopicOf = await query(subTopicOfSql, [id]);

    // Get Synonyms (terms that have this term as SYNONYMOF)
    const synonymsSql = `
      SELECT TERMID, ENGLISH, FRENCH, ARABIC
      FROM term
      WHERE SYNONYMOF = ?
    `;
    const synonyms = await query(synonymsSql, [id]);

    // Get Attachments
    const attachmentsSql = `
      SELECT ATTACHEDID, TERMID, ATTACHEDDATA, ATTACHEDTYPE
      FROM attached
      WHERE TERMID = ?
    `;
    const attachments = await query(attachmentsSql, [id]);

    res.json({
      ...term,
      seeAlso,
      compareTo,
      superTopicOf,
      subTopicOf,
      synonyms,
      attachments,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/terms - Create new term
router.post('/', async (req, res, next) => {
  try {
    const {
      ENGLISH, FRENCH, ARABIC,
      ENGLISHDEFINITION, FRENCHDEFINITION, ARABICDEFINITION,
      ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM,
      ENGLISHSOCALLED, FRENCHSOCALLED, ARABICSOCALLED,
      ENGLISHDEFINITIONNBR, FRENCHDEFINITIONNBR, ARABICDEFINITIONNBR,
      SYNONYMOF, APPENDIXID
    } = req.body;

    const sql = `
      INSERT INTO term (
        ENGLISH, FRENCH, ARABIC,
        ENGLISHDEFINITION, FRENCHDEFINITION, ARABICDEFINITION,
        ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM,
        ENGLISHSOCALLED, FRENCHSOCALLED, ARABICSOCALLED,
        ENGLISHDEFINITIONNBR, FRENCHDEFINITIONNBR, ARABICDEFINITIONNBR,
        SYNONYMOF, APPENDIXID
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      ENGLISH || null, FRENCH || null, ARABIC || null,
      ENGLISHDEFINITION || null, FRENCHDEFINITION || null, ARABICDEFINITION || null,
      ENGLISHACRONYM || null, FRENCHACRONYM || null, ARABICACRONYM || null,
      ENGLISHSOCALLED || null, FRENCHSOCALLED || null, ARABICSOCALLED || null,
      ENGLISHDEFINITIONNBR || null, FRENCHDEFINITIONNBR || null, ARABICDEFINITIONNBR || null,
      SYNONYMOF || null, APPENDIXID || 0
    ];

    const result = await query(sql, params);
    
    res.status(201).json({
      message: 'Term created successfully',
      TERMID: result.insertId,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/terms/:id - Update term
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      ENGLISH, FRENCH, ARABIC,
      ENGLISHDEFINITION, FRENCHDEFINITION, ARABICDEFINITION,
      ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM,
      ENGLISHSOCALLED, FRENCHSOCALLED, ARABICSOCALLED,
      ENGLISHDEFINITIONNBR, FRENCHDEFINITIONNBR, ARABICDEFINITIONNBR,
      SYNONYMOF, APPENDIXID
    } = req.body;

    const sql = `
      UPDATE term SET
        ENGLISH = ?, FRENCH = ?, ARABIC = ?,
        ENGLISHDEFINITION = ?, FRENCHDEFINITION = ?, ARABICDEFINITION = ?,
        ENGLISHACRONYM = ?, FRENCHACRONYM = ?, ARABICACRONYM = ?,
        ENGLISHSOCALLED = ?, FRENCHSOCALLED = ?, ARABICSOCALLED = ?,
        ENGLISHDEFINITIONNBR = ?, FRENCHDEFINITIONNBR = ?, ARABICDEFINITIONNBR = ?,
        SYNONYMOF = ?, APPENDIXID = ?
      WHERE TERMID = ?
    `;

    const params = [
      ENGLISH || null, FRENCH || null, ARABIC || null,
      ENGLISHDEFINITION || null, FRENCHDEFINITION || null, ARABICDEFINITION || null,
      ENGLISHACRONYM || null, FRENCHACRONYM || null, ARABICACRONYM || null,
      ENGLISHSOCALLED || null, FRENCHSOCALLED || null, ARABICSOCALLED || null,
      ENGLISHDEFINITIONNBR || null, FRENCHDEFINITIONNBR || null, ARABICDEFINITIONNBR || null,
      SYNONYMOF || null, APPENDIXID || 0,
      id
    ];

    const result = await query(sql, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Term not found' });
    }

    res.json({ message: 'Term updated successfully' });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/terms/:id - Delete term
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Delete related records first
    await query('DELETE FROM seealso WHERE TERMID = ? OR SEEALSO = ?', [id, id]);
    await query('DELETE FROM compareto WHERE TERMID = ? OR COMPARETO = ?', [id, id]);
    await query('DELETE FROM supertopicof WHERE SUPERTOPIC = ? OR SUBTOPIC = ?', [id, id]);
    await query('DELETE FROM attached WHERE TERMID = ?', [id]);

    // Update terms that have this as SYNONYMOF
    await query('UPDATE term SET SYNONYMOF = NULL WHERE SYNONYMOF = ?', [id]);

    // Delete the term
    const result = await query('DELETE FROM term WHERE TERMID = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Term not found' });
    }

    res.json({ message: 'Term deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// GET /api/terms/search/advanced - Advanced search with multiple criteria
router.get('/search/advanced', async (req, res, next) => {
  try {
    const {
      english,
      french,
      arabic,
      englishDef,
      frenchDef,
      arabicDef,
      page = 1,
      limit = 20,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let whereClause = 'WHERE (t.APPENDIXID = 0 OR t.APPENDIXID IS NULL)';

    if (english) {
      whereClause += ' AND t.ENGLISH LIKE ?';
      params.push('%' + english + '%');
    }
    if (french) {
      whereClause += ' AND t.FRENCH LIKE ?';
      params.push('%' + french + '%');
    }
    if (arabic) {
      whereClause += ' AND t.ARABIC LIKE ?';
      params.push('%' + arabic + '%');
    }
    if (englishDef) {
      whereClause += ' AND t.ENGLISHDEFINITION LIKE ?';
      params.push('%' + englishDef + '%');
    }
    if (frenchDef) {
      whereClause += ' AND t.FRENCHDEFINITION LIKE ?';
      params.push('%' + frenchDef + '%');
    }
    if (arabicDef) {
      whereClause += ' AND t.ARABICDEFINITION LIKE ?';
      params.push('%' + arabicDef + '%');
    }

    // Get total count
    const countSql = 'SELECT COUNT(*) as total FROM term t ' + whereClause;
    const countResult = await query(countSql, params);
    const total = countResult[0].total;

    // Get results
    const sql = `
      SELECT 
        t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC,
        t.ENGLISHDEFINITION, t.FRENCHDEFINITION, t.ARABICDEFINITION,
        t.ENGLISHACRONYM, t.FRENCHACRONYM, t.ARABICACRONYM,
        t.ENGLISHSOCALLED, t.FRENCHSOCALLED, t.ARABICSOCALLED
      FROM term t
      ${whereClause}
      ORDER BY t.ENGLISH
      LIMIT ? OFFSET ?
    `;

    params.push(parseInt(limit), offset);
    const terms = await query(sql, params);

    res.json({
      data: terms,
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

export default router;
