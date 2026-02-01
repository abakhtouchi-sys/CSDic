import express from 'express';
import { query } from '../db.js';

const router = express.Router();

// ==================== SEE ALSO ====================

// GET /api/relationships/seealso - Get all see also relationships
router.get('/seealso', async (req, res, next) => {
  try {
    const { termId } = req.query;
    
    let sql = `
      SELECT 
        sa.TERMID,
        sa.SEEALSO,
        t1.ENGLISH as TERM_ENGLISH,
        t1.FRENCH as TERM_FRENCH,
        t1.ARABIC as TERM_ARABIC,
        t2.ENGLISH as SEEALSO_ENGLISH,
        t2.FRENCH as SEEALSO_FRENCH,
        t2.ARABIC as SEEALSO_ARABIC
      FROM seealso sa
      JOIN term t1 ON sa.TERMID = t1.TERMID
      JOIN term t2 ON sa.SEEALSO = t2.TERMID
    `;
    
    const params = [];
    
    if (termId) {
      sql += ' WHERE sa.TERMID = ?';
      params.push(termId);
    }
    
    sql += ' ORDER BY t1.ENGLISH, t2.ENGLISH';
    
    const results = await query(sql, params);
    res.json(results);
  } catch (error) {
    next(error);
  }
});

// POST /api/relationships/seealso - Create see also relationship
router.post('/seealso', async (req, res, next) => {
  try {
    const { termId, seeAlsoId } = req.body;
    
    if (!termId || !seeAlsoId) {
      return res.status(400).json({ error: 'termId and seeAlsoId are required' });
    }
    
    if (termId === seeAlsoId) {
      return res.status(400).json({ error: 'A term cannot reference itself' });
    }
    
    // Check if both terms exist
    const termsCheck = await query(
      'SELECT TERMID FROM term WHERE TERMID IN (?, ?)',
      [termId, seeAlsoId]
    );
    
    if (termsCheck.length !== 2) {
      return res.status(404).json({ error: 'One or both terms not found' });
    }
    
    // Check if relationship already exists
    const existingCheck = await query(
      'SELECT * FROM seealso WHERE TERMID = ? AND SEEALSO = ?',
      [termId, seeAlsoId]
    );
    
    if (existingCheck.length > 0) {
      return res.status(400).json({ error: 'Relationship already exists' });
    }
    
    await query('INSERT INTO seealso (TERMID, SEEALSO) VALUES (?, ?)', [termId, seeAlsoId]);
    
    res.status(201).json({ message: 'See Also relationship created successfully' });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/relationships/seealso - Delete see also relationship
router.delete('/seealso', async (req, res, next) => {
  try {
    const { termId, seeAlsoId } = req.body;
    
    if (!termId || !seeAlsoId) {
      return res.status(400).json({ error: 'termId and seeAlsoId are required' });
    }
    
    const result = await query(
      'DELETE FROM seealso WHERE TERMID = ? AND SEEALSO = ?',
      [termId, seeAlsoId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Relationship not found' });
    }
    
    res.json({ message: 'See Also relationship deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// ==================== COMPARE TO ====================

// GET /api/relationships/compareto - Get all compare to relationships
router.get('/compareto', async (req, res, next) => {
  try {
    const { termId } = req.query;
    
    let sql = `
      SELECT 
        ct.TERMID,
        ct.COMPARETO,
        t1.ENGLISH as TERM_ENGLISH,
        t1.FRENCH as TERM_FRENCH,
        t1.ARABIC as TERM_ARABIC,
        t2.ENGLISH as COMPARETO_ENGLISH,
        t2.FRENCH as COMPARETO_FRENCH,
        t2.ARABIC as COMPARETO_ARABIC
      FROM compareto ct
      JOIN term t1 ON ct.TERMID = t1.TERMID
      JOIN term t2 ON ct.COMPARETO = t2.TERMID
    `;
    
    const params = [];
    
    if (termId) {
      sql += ' WHERE ct.TERMID = ?';
      params.push(termId);
    }
    
    sql += ' ORDER BY t1.ENGLISH, t2.ENGLISH';
    
    const results = await query(sql, params);
    res.json(results);
  } catch (error) {
    next(error);
  }
});

// POST /api/relationships/compareto - Create compare to relationship
router.post('/compareto', async (req, res, next) => {
  try {
    const { termId, compareToId } = req.body;
    
    if (!termId || !compareToId) {
      return res.status(400).json({ error: 'termId and compareToId are required' });
    }
    
    if (termId === compareToId) {
      return res.status(400).json({ error: 'A term cannot reference itself' });
    }
    
    // Check if both terms exist
    const termsCheck = await query(
      'SELECT TERMID FROM term WHERE TERMID IN (?, ?)',
      [termId, compareToId]
    );
    
    if (termsCheck.length !== 2) {
      return res.status(404).json({ error: 'One or both terms not found' });
    }
    
    // Check if relationship already exists
    const existingCheck = await query(
      'SELECT * FROM compareto WHERE TERMID = ? AND COMPARETO = ?',
      [termId, compareToId]
    );
    
    if (existingCheck.length > 0) {
      return res.status(400).json({ error: 'Relationship already exists' });
    }
    
    await query('INSERT INTO compareto (TERMID, COMPARETO) VALUES (?, ?)', [termId, compareToId]);
    
    res.status(201).json({ message: 'Compare To relationship created successfully' });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/relationships/compareto - Delete compare to relationship
router.delete('/compareto', async (req, res, next) => {
  try {
    const { termId, compareToId } = req.body;
    
    if (!termId || !compareToId) {
      return res.status(400).json({ error: 'termId and compareToId are required' });
    }
    
    const result = await query(
      'DELETE FROM compareto WHERE TERMID = ? AND COMPARETO = ?',
      [termId, compareToId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Relationship not found' });
    }
    
    res.json({ message: 'Compare To relationship deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// ==================== SUPER TOPIC OF ====================

// GET /api/relationships/supertopicof - Get all supertopic relationships
router.get('/supertopicof', async (req, res, next) => {
  try {
    const { termId, asSuper, asSub } = req.query;
    
    let sql = `
      SELECT 
        st.SUPERTOPIC,
        st.SUBTOPIC,
        t1.ENGLISH as SUPERTOPIC_ENGLISH,
        t1.FRENCH as SUPERTOPIC_FRENCH,
        t1.ARABIC as SUPERTOPIC_ARABIC,
        t2.ENGLISH as SUBTOPIC_ENGLISH,
        t2.FRENCH as SUBTOPIC_FRENCH,
        t2.ARABIC as SUBTOPIC_ARABIC
      FROM supertopicof st
      JOIN term t1 ON st.SUPERTOPIC = t1.TERMID
      JOIN term t2 ON st.SUBTOPIC = t2.TERMID
    `;
    
    const params = [];
    let whereAdded = false;
    
    if (termId && asSuper === 'true') {
      sql += ' WHERE st.SUPERTOPIC = ?';
      params.push(termId);
      whereAdded = true;
    } else if (termId && asSub === 'true') {
      sql += ' WHERE st.SUBTOPIC = ?';
      params.push(termId);
      whereAdded = true;
    } else if (termId) {
      sql += ' WHERE st.SUPERTOPIC = ? OR st.SUBTOPIC = ?';
      params.push(termId, termId);
      whereAdded = true;
    }
    
    sql += ' ORDER BY t1.ENGLISH, t2.ENGLISH';
    
    const results = await query(sql, params);
    res.json(results);
  } catch (error) {
    next(error);
  }
});

// POST /api/relationships/supertopicof - Create supertopic relationship
router.post('/supertopicof', async (req, res, next) => {
  try {
    const { superTopicId, subTopicId } = req.body;
    
    if (!superTopicId || !subTopicId) {
      return res.status(400).json({ error: 'superTopicId and subTopicId are required' });
    }
    
    if (superTopicId === subTopicId) {
      return res.status(400).json({ error: 'A term cannot be its own supertopic' });
    }
    
    // Check if both terms exist
    const termsCheck = await query(
      'SELECT TERMID FROM term WHERE TERMID IN (?, ?)',
      [superTopicId, subTopicId]
    );
    
    if (termsCheck.length !== 2) {
      return res.status(404).json({ error: 'One or both terms not found' });
    }
    
    // Check if relationship already exists
    const existingCheck = await query(
      'SELECT * FROM supertopicof WHERE SUPERTOPIC = ? AND SUBTOPIC = ?',
      [superTopicId, subTopicId]
    );
    
    if (existingCheck.length > 0) {
      return res.status(400).json({ error: 'Relationship already exists' });
    }
    
    // Check for circular reference
    const circularCheck = await query(
      'SELECT * FROM supertopicof WHERE SUPERTOPIC = ? AND SUBTOPIC = ?',
      [subTopicId, superTopicId]
    );
    
    if (circularCheck.length > 0) {
      return res.status(400).json({ error: 'This would create a circular reference' });
    }
    
    await query(
      'INSERT INTO supertopicof (SUPERTOPIC, SUBTOPIC) VALUES (?, ?)',
      [superTopicId, subTopicId]
    );
    
    res.status(201).json({ message: 'Super Topic relationship created successfully' });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/relationships/supertopicof - Delete supertopic relationship
router.delete('/supertopicof', async (req, res, next) => {
  try {
    const { superTopicId, subTopicId } = req.body;
    
    if (!superTopicId || !subTopicId) {
      return res.status(400).json({ error: 'superTopicId and subTopicId are required' });
    }
    
    const result = await query(
      'DELETE FROM supertopicof WHERE SUPERTOPIC = ? AND SUBTOPIC = ?',
      [superTopicId, subTopicId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Relationship not found' });
    }
    
    res.json({ message: 'Super Topic relationship deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// ==================== SYNONYM ====================

// GET /api/relationships/synonyms/:termId - Get synonyms for a term
router.get('/synonyms/:termId', async (req, res, next) => {
  try {
    const { termId } = req.params;
    
    // Get terms that have this term as their SYNONYMOF
    const sql = `
      SELECT 
        t.TERMID,
        t.ENGLISH,
        t.FRENCH,
        t.ARABIC,
        t.ENGLISHACRONYM,
        t.FRENCHACRONYM,
        t.ARABICACRONYM
      FROM term t
      WHERE t.SYNONYMOF = ?
      ORDER BY t.ENGLISH
    `;
    
    const synonyms = await query(sql, [termId]);
    
    // Also get the term this is a synonym of
    const mainTermSql = `
      SELECT 
        t2.TERMID,
        t2.ENGLISH,
        t2.FRENCH,
        t2.ARABIC
      FROM term t1
      JOIN term t2 ON t1.SYNONYMOF = t2.TERMID
      WHERE t1.TERMID = ?
    `;
    
    const synonymOf = await query(mainTermSql, [termId]);
    
    res.json({
      synonyms,
      synonymOf: synonymOf.length > 0 ? synonymOf[0] : null
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/relationships/synonyms/:termId - Set synonym relationship
router.put('/synonyms/:termId', async (req, res, next) => {
  try {
    const { termId } = req.params;
    const { synonymOfId } = req.body;
    
    // synonymOfId can be null to remove the relationship
    if (synonymOfId !== null && synonymOfId !== undefined) {
      if (termId == synonymOfId) {
        return res.status(400).json({ error: 'A term cannot be a synonym of itself' });
      }
      
      // Check if target term exists
      const termCheck = await query('SELECT TERMID FROM term WHERE TERMID = ?', [synonymOfId]);
      if (termCheck.length === 0) {
        return res.status(404).json({ error: 'Target term not found' });
      }
    }
    
    await query('UPDATE term SET SYNONYMOF = ? WHERE TERMID = ?', [synonymOfId || null, termId]);
    
    res.json({ message: 'Synonym relationship updated successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
