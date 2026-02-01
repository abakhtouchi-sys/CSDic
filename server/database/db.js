const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs-extra');

const DB_PATH = path.join(__dirname, 'dictionary.sqlite');

// Ensure database exists before connection
if (!fs.existsSync(DB_PATH)) {
    console.error(`Database not found at ${DB_PATH}. Please run: npm run db:init`);
    // Try to use fallback if it's during startup
}

const db_connection = new Database(DB_PATH);
db_connection.pragma('journal_mode = WAL');

// TERM operations
const termDb = {
    getAll: (params = {}) => {
        let query = `
      SELECT t.*, 
        (SELECT p_en.ENGLISH FROM term p_en WHERE p_en.TERMID = t.SYNONYMOF) as SYNONYMOF_ENGLISH,
        (SELECT GROUP_CONCAT(c_en.TERMID || '|' || COALESCE(c_en.ENGLISH, ''), ', ') FROM term c_en WHERE c_en.SYNONYMOF = t.TERMID AND (t.ENGLISHACRONYM IS NULL OR c_en.ENGLISH != t.ENGLISHACRONYM)) as SYNONYMS_ENGLISH,
        (SELECT p_fr.FRENCH FROM term p_fr WHERE p_fr.TERMID = t.SYNONYMOF) as SYNONYMOF_FRENCH,
        (SELECT GROUP_CONCAT(c_fr.TERMID || '|' || COALESCE(c_fr.FRENCH, ''), ', ') FROM term c_fr WHERE c_fr.SYNONYMOF = t.TERMID AND (t.FRENCHACRONYM IS NULL OR c_fr.FRENCH != t.FRENCHACRONYM)) as SYNONYMS_FRENCH,
        (SELECT p_ar.ARABIC FROM term p_ar WHERE p_ar.TERMID = t.SYNONYMOF) as SYNONYMOF_ARABIC,
        (SELECT GROUP_CONCAT(c_ar.TERMID || '|' || COALESCE(c_ar.ARABIC, ''), ', ') FROM term c_ar WHERE c_ar.SYNONYMOF = t.TERMID AND (t.ARABICACRONYM IS NULL OR c_ar.ARABIC != t.ARABICACRONYM)) as SYNONYMS_ARABIC
      FROM term t 
      WHERE t.deleted = 0
    `;
        const values = [];

        // Filter by appendix
        if (params.appendixId !== undefined) {
            const appId = params.appendixId === 'main' ? 0 : parseInt(params.appendixId);
            query += ' AND t.APPENDIXID = ?';
            values.push(appId);
        }

        // Search
        if (params.q) {
            const q = params.q.trim();
            const matchCase = params.matchCase === 'true';
            const wholeWord = params.wholeWord === 'true';

            const searchEnglish = params.searchEnglish !== 'false';
            const searchFrench = params.searchFrench !== 'false';
            const searchArabic = params.searchArabic !== 'false';

            const searchFields = [];
            if (searchEnglish) searchFields.push('ENGLISH');
            if (searchFrench) searchFields.push('FRENCH');
            if (searchArabic) searchFields.push('ARABIC');

            // If user somehow unchecked all on backend, default to term fields
            if (searchFields.length === 0) searchFields.push('ENGLISH', 'FRENCH', 'ARABIC');

            if (params.includeAlsoCalled === 'true') {
                if (searchEnglish) searchFields.push('ENGLISHSOCALLED');
                if (searchFrench) searchFields.push('FRENCHSOCALLED');
                if (searchArabic) searchFields.push('ARABICSOCALLED');
            }
            if (params.includeAcronyms === 'true') {
                if (searchEnglish) searchFields.push('ENGLISHACRONYM');
                if (searchFrench) searchFields.push('FRENCHACRONYM');
                if (searchArabic) searchFields.push('ARABICACRONYM');
            }
            if (params.includeDefinitions === 'true') {
                if (searchEnglish) searchFields.push('ENGLISHDEFINITION');
                if (searchFrench) searchFields.push('FRENCHDEFINITION');
                if (searchArabic) searchFields.push('ARABICDEFINITION');
            }

            const conditions = [];
            searchFields.forEach(field => {
                if (matchCase) {
                    if (wholeWord) {
                        // GLOB is case sensitive. Pattern matches whole word if no * around it.
                        // But we want to match it as a word within a sentence too.
                        // SQLite GLOB doesn't have word boundaries easily. 
                        // We'll use a simpler approach: strict match OR surrounded by spaces
                        conditions.push(`(t.${field} GLOB ? OR t.${field} GLOB ? OR t.${field} GLOB ? OR t.${field} GLOB ?)`);
                        values.push(q, q + ' *', '* ' + q, '* ' + q + ' *');
                    } else {
                        conditions.push(`t.${field} GLOB ?`);
                        values.push('*' + q + '*');
                    }
                } else {
                    if (wholeWord) {
                        // Case-insensitive whole word
                        conditions.push(`(' ' || t.${field} || ' ' LIKE ?)`);
                        values.push('% ' + q + ' %');
                    } else {
                        conditions.push(`t.${field} LIKE ?`);
                        values.push('%' + q + '%');
                    }
                }
            });

            query += ` AND (${conditions.join(' OR ')})`;
        }

        // Filter by letter
        if (params.letter && params.language) {
            const language = params.language.toUpperCase();
            const allowedLangs = ['ENGLISH', 'FRENCH', 'ARABIC'];
            if (allowedLangs.includes(language)) {
                if (params.letter === '#') {
                    // Define standard alphabets (including Latin for Arabic)
                    const primaryAlphabet = language === 'ARABIC'
                        ? 'اأبتثجحخدذرزسشصضطظعغفقكلمنهويABCDEFGHIJKLMNOPQRSTUVWXYZ'
                        : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

                    query += ` AND (SUBSTR(UPPER(${language}), 1, 1) NOT IN (${primaryAlphabet.split('').map(() => '?').join(', ')}))`;
                    values.push(...primaryAlphabet.split(''));
                } else {
                    query += ` AND ${language} LIKE ?`;
                    values.push(`${params.letter}%`);
                }
            }
        }

        // Pagination preparation for total count
        const countQuery = query.replace(/SELECT[\s\S]*?FROM term t/, 'SELECT COUNT(*) as total FROM term t');
        const total = db_connection.prepare(countQuery).get(...values).total;

        // Sort
        const sortField = (params.sortBy || 'ENGLISH').toUpperCase();
        const sortOrder = params.sortOrder === 'DESC' ? 'DESC' : 'ASC';
        const allowedSortFields = ['ENGLISH', 'FRENCH', 'ARABIC', 'TERMID', 'LASTUPDATE'];
        const finalSortField = allowedSortFields.includes(sortField) ? sortField : 'ENGLISH';
        query += ` ORDER BY t.${finalSortField} COLLATE NOCASE ${sortOrder}`;

        // Pagination
        const page = parseInt(params.page) || 1;
        const limit = parseInt(params.limit) || 20;
        const offset = (page - 1) * limit;
        query += ' LIMIT ? OFFSET ?';
        values.push(limit, offset);

        const rows = db_connection.prepare(query).all(...values);
        const totalPages = Math.ceil(total / limit);

        return {
            data: rows,
            pagination: { page, limit, total, totalPages }
        };
    },

    getById: (id) => {
        const term = db_connection.prepare('SELECT * FROM term WHERE TERMID = ?').get(id);
        if (!term) return null;

        // Get see_also
        const seeAlso = db_connection.prepare(`
      SELECT t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC, t.ENGLISHACRONYM, t.FRENCHACRONYM, t.ARABICACRONYM
      FROM term t 
      JOIN seealso s ON t.TERMID = s.SEEALSO 
      WHERE s.TERMID = ?
    `).all(id);

        // Get compare_to
        const compareTo = db_connection.prepare(`
      SELECT t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC, t.ENGLISHACRONYM, t.FRENCHACRONYM, t.ARABICACRONYM
      FROM term t 
      JOIN compareto c ON t.TERMID = c.COMPARETO 
      WHERE c.TERMID = ?
    `).all(id);

        // Get synonyms
        // Case 1: This term is a synonym of another term
        const synonymOf = term.SYNONYMOF ? db_connection.prepare(`
      SELECT TERMID, ENGLISH, FRENCH, ARABIC, ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM
      FROM term WHERE TERMID = ?
    `).get(term.SYNONYMOF) : null;

        // Case 2: Other terms are synonyms of this term
        const synonyms = db_connection.prepare(`
      SELECT TERMID, ENGLISH, FRENCH, ARABIC, ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM
      FROM term WHERE SYNONYMOF = ?
    `).all(id);

        // Combine into a list for consistent frontend display
        const synonymList = synonymOf ? [synonymOf, ...synonyms] : synonyms;

        // Get super topics (this term is a sub-topic of these)
        const superTopics = db_connection.prepare(`
      SELECT t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC, t.ENGLISHACRONYM, t.FRENCHACRONYM, t.ARABICACRONYM
      FROM supertopicof s
      JOIN term t ON s.TERMID = t.TERMID
      WHERE s.SUPERTOPICOF = ?
    `).all(id);

        // Get sub topics (these terms are sub-topics of this term)
        const subTopics = db_connection.prepare(`
      SELECT t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC, t.ENGLISHACRONYM, t.FRENCHACRONYM, t.ARABICACRONYM
      FROM supertopicof s
      JOIN term t ON s.SUPERTOPICOF = t.TERMID
      WHERE s.TERMID = ?
    `).all(id);

        // Get attachments
        const attachments = db_connection.prepare('SELECT * FROM attached WHERE TERMID = ?').all(id);

        return {
            ...term,
            seeAlso,
            compareTo,
            synonyms: synonymList,
            superTopicOf: subTopics,
            subTopicOf: superTopics,
            attachments
        };
    },

    create: (data) => {
        const columns = Object.keys(data);
        const placeholders = columns.map(() => '?').join(', ');
        const query = `INSERT INTO term (${columns.join(', ')}) VALUES (${placeholders})`;
        const info = db_connection.prepare(query).run(...Object.values(data));
        return { ...data, TERMID: info.lastInsertRowid };
    },

    update: (id, data) => {
        const columns = Object.keys(data);
        const setClause = columns.map(col => `${col} = ?`).join(', ');
        const query = `UPDATE term SET ${setClause}, LASTUPDATE = CURRENT_TIMESTAMP WHERE TERMID = ?`;
        const check = db_connection.prepare(query).run(...Object.values(data), id);
        if (check.changes === 0) return null;
        return termDb.getById(id);
    },

    delete: (id) => {
        const info = db_connection.prepare('UPDATE term SET deleted = 1 WHERE TERMID = ?').run(id);
        return info.changes > 0;
    },

    autocomplete: (params = {}) => {
        const q = (params.q || '').trim();
        if (!q) return [];

        const limit = parseInt(params.limit) || 10;
        const matchCase = params.matchCase === 'true';
        const wholeWord = params.wholeWord === 'true';

        const searchEnglish = params.searchEnglish !== 'false';
        const searchFrench = params.searchFrench !== 'false';
        const searchArabic = params.searchArabic !== 'false';

        const searchFields = [];
        if (searchEnglish) searchFields.push('ENGLISH');
        if (searchFrench) searchFields.push('FRENCH');
        if (searchArabic) searchFields.push('ARABIC');

        if (searchFields.length === 0) searchFields.push('ENGLISH', 'FRENCH', 'ARABIC');

        if (params.includeAlsoCalled === 'true') {
            if (searchEnglish) searchFields.push('ENGLISHSOCALLED');
            if (searchFrench) searchFields.push('FRENCHSOCALLED');
            if (searchArabic) searchFields.push('ARABICSOCALLED');
        }
        if (params.includeAcronyms === 'true') {
            if (searchEnglish) searchFields.push('ENGLISHACRONYM');
            if (searchFrench) searchFields.push('FRENCHACRONYM');
            if (searchArabic) searchFields.push('ARABICACRONYM');
        }

        const conditions = [];
        const values = [];

        searchFields.forEach(field => {
            if (matchCase) {
                if (wholeWord) {
                    conditions.push(`(t.${field} GLOB ? OR t.${field} GLOB ? OR t.${field} GLOB ? OR t.${field} GLOB ?)`);
                    values.push(q, q + ' *', '* ' + q, '* ' + q + ' *');
                } else {
                    conditions.push(`t.${field} GLOB ?`);
                    values.push('*' + q + '*');
                }
            } else {
                if (wholeWord) {
                    conditions.push(`(' ' || t.${field} || ' ' LIKE ?)`);
                    values.push('% ' + q + ' %');
                } else {
                    conditions.push(`t.${field} LIKE ?`);
                    values.push('%' + q + '%');
                }
            }
        });

        const sortLanguage = (params.language || 'ENGLISH').toUpperCase();
        const sortCol = ['ENGLISH', 'FRENCH', 'ARABIC'].includes(sortLanguage) ? sortLanguage : 'ENGLISH';

        const query = `
      SELECT 
        TERMID, ENGLISH, FRENCH, ARABIC, 
        ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM,
        ENGLISHSOCALLED, FRENCHSOCALLED, ARABICSOCALLED,
        APPENDIXID
      FROM term t
      WHERE (${conditions.join(' OR ')}) AND deleted = 0 
      ORDER BY 
        CASE WHEN t.${sortCol} LIKE ? THEN 0 ELSE 1 END,
        t.${sortCol} COLLATE NOCASE ASC
      LIMIT ?
    `;

        values.push(`${q}%`, limit);

        return db_connection.prepare(query).all(...values);
    },

    advancedSearch: (params) => {
        let query = `
      SELECT t.*, 
        (SELECT p_en.ENGLISH FROM term p_en WHERE p_en.TERMID = t.SYNONYMOF) as SYNONYMOF_ENGLISH,
        (SELECT GROUP_CONCAT(c_en.TERMID || '|' || COALESCE(c_en.ENGLISH, ''), ', ') FROM term c_en WHERE c_en.SYNONYMOF = t.TERMID AND (t.ENGLISHACRONYM IS NULL OR c_en.ENGLISH != t.ENGLISHACRONYM)) as SYNONYMS_ENGLISH,
        (SELECT p_fr.FRENCH FROM term p_fr WHERE p_fr.TERMID = t.SYNONYMOF) as SYNONYMOF_FRENCH,
        (SELECT GROUP_CONCAT(c_fr.TERMID || '|' || COALESCE(c_fr.FRENCH, ''), ', ') FROM term c_fr WHERE c_fr.SYNONYMOF = t.TERMID AND (t.FRENCHACRONYM IS NULL OR c_fr.FRENCH != t.FRENCHACRONYM)) as SYNONYMS_FRENCH,
        (SELECT p_ar.ARABIC FROM term p_ar WHERE p_ar.TERMID = t.SYNONYMOF) as SYNONYMOF_ARABIC,
        (SELECT GROUP_CONCAT(c_ar.TERMID || '|' || COALESCE(c_ar.ARABIC, ''), ', ') FROM term c_ar WHERE c_ar.SYNONYMOF = t.TERMID AND (t.ARABICACRONYM IS NULL OR c_ar.ARABIC != t.ARABICACRONYM)) as SYNONYMS_ARABIC
      FROM term t 
      WHERE t.deleted = 0
    `;
        const values = [];

        if (params.english) {
            query += ' AND t.ENGLISH LIKE ?';
            values.push(`%${params.english}%`);
        }
        if (params.french) {
            query += ' AND t.FRENCH LIKE ?';
            values.push(`%${params.french}%`);
        }
        if (params.arabic) {
            query += ' AND t.ARABIC LIKE ?';
            values.push(`%${params.arabic}%`);
        }
        if (params.englishDef) {
            query += ' AND t.ENGLISHDEFINITION LIKE ?';
            values.push(`%${params.englishDef}%`);
        }
        if (params.frenchDef) {
            query += ' AND t.FRENCHDEFINITION LIKE ?';
            values.push(`%${params.frenchDef}%`);
        }
        if (params.arabicDef) {
            query += ' AND t.ARABICDEFINITION LIKE ?';
            values.push(`%${params.arabicDef}%`);
        }

        const total = db_connection.prepare(query.replace(/SELECT[\s\S]*?FROM term t/, 'SELECT COUNT(*) as total FROM term t')).get(...values).total;

        const page = parseInt(params.page) || 1;
        const limit = parseInt(params.limit) || 20;
        const offset = (page - 1) * limit;
        query += ' ORDER BY t.ENGLISH COLLATE NOCASE ASC LIMIT ? OFFSET ?';
        values.push(limit, offset);

        const rows = db_connection.prepare(query).all(...values);
        return {
            data: rows,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
        };
    },

    exportAll: (params = {}) => {
        // 1. Fetch all matching terms (reusing filter logic from getAll, simplified)
        // We need to duplicate the filter logic here because extracting it cleanly requires significant refactoring
        let query = `
      SELECT t.*, 
        (SELECT p_en.ENGLISH FROM term p_en WHERE p_en.TERMID = t.SYNONYMOF) as SYNONYMOF_ENGLISH,
        (SELECT GROUP_CONCAT(c_en.TERMID || '|' || COALESCE(c_en.ENGLISH, ''), ', ') FROM term c_en WHERE c_en.SYNONYMOF = t.TERMID AND (t.ENGLISHACRONYM IS NULL OR c_en.ENGLISH != t.ENGLISHACRONYM)) as SYNONYMS_ENGLISH,
        (SELECT p_fr.FRENCH FROM term p_fr WHERE p_fr.TERMID = t.SYNONYMOF) as SYNONYMOF_FRENCH,
        (SELECT GROUP_CONCAT(c_fr.TERMID || '|' || COALESCE(c_fr.FRENCH, ''), ', ') FROM term c_fr WHERE c_fr.SYNONYMOF = t.TERMID AND (t.FRENCHACRONYM IS NULL OR c_fr.FRENCH != t.FRENCHACRONYM)) as SYNONYMS_FRENCH,
        (SELECT p_ar.ARABIC FROM term p_ar WHERE p_ar.TERMID = t.SYNONYMOF) as SYNONYMOF_ARABIC,
        (SELECT GROUP_CONCAT(c_ar.TERMID || '|' || COALESCE(c_ar.ARABIC, ''), ', ') FROM term c_ar WHERE c_ar.SYNONYMOF = t.TERMID AND (t.ARABICACRONYM IS NULL OR c_ar.ARABIC != t.ARABICACRONYM)) as SYNONYMS_ARABIC
      FROM term t 
      WHERE t.deleted = 0
    `;
        const values = [];

        // Filter by appendix
        if (params.appendixId !== undefined) {
            const appId = params.appendixId === 'main' ? 0 : parseInt(params.appendixId);
            query += ' AND t.APPENDIXID = ?';
            values.push(appId);
        }

        // Search (Same logic as getAll)
        if (params.q) {
            const q = params.q.trim();
            const matchCase = params.matchCase === 'true';
            const wholeWord = params.wholeWord === 'true';
            const searchEnglish = params.searchEnglish !== 'false';
            const searchFrench = params.searchFrench !== 'false';
            const searchArabic = params.searchArabic !== 'false';

            const searchFields = [];
            if (searchEnglish) searchFields.push('ENGLISH');
            if (searchFrench) searchFields.push('FRENCH');
            if (searchArabic) searchFields.push('ARABIC');
            if (searchFields.length === 0) searchFields.push('ENGLISH', 'FRENCH', 'ARABIC');

            if (params.includeAlsoCalled === 'true') {
                if (searchEnglish) searchFields.push('ENGLISHSOCALLED');
                if (searchFrench) searchFields.push('FRENCHSOCALLED');
                if (searchArabic) searchFields.push('ARABICSOCALLED');
            }
            if (params.includeAcronyms === 'true') {
                if (searchEnglish) searchFields.push('ENGLISHACRONYM');
                if (searchFrench) searchFields.push('FRENCHACRONYM');
                if (searchArabic) searchFields.push('ARABICACRONYM');
            }
            if (params.includeDefinitions === 'true') {
                if (searchEnglish) searchFields.push('ENGLISHDEFINITION');
                if (searchFrench) searchFields.push('FRENCHDEFINITION');
                if (searchArabic) searchFields.push('ARABICDEFINITION');
            }

            const conditions = [];
            searchFields.forEach(field => {
                if (matchCase) {
                    if (wholeWord) {
                        conditions.push(`(t.${field} GLOB ? OR t.${field} GLOB ? OR t.${field} GLOB ? OR t.${field} GLOB ?)`);
                        values.push(q, q + ' *', '* ' + q, '* ' + q + ' *');
                    } else {
                        conditions.push(`t.${field} GLOB ?`);
                        values.push('*' + q + '*');
                    }
                } else {
                    if (wholeWord) {
                        conditions.push(`(' ' || t.${field} || ' ' LIKE ?)`);
                        values.push('% ' + q + ' %');
                    } else {
                        conditions.push(`t.${field} LIKE ?`);
                        values.push('%' + q + '%');
                    }
                }
            });
            query += ` AND (${conditions.join(' OR ')})`;
        }

        // Filter by letter
        if (params.letter && params.language) {
            const language = params.language.toUpperCase();
            if (['ENGLISH', 'FRENCH', 'ARABIC'].includes(language)) {
                if (params.letter === '#') {
                    const primaryAlphabet = language === 'ARABIC'
                        ? 'اأبتثجحخدذرزسشصضطظعغفقكلمنهويABCDEFGHIJKLMNOPQRSTUVWXYZ'
                        : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
                    query += ` AND (SUBSTR(UPPER(${language}), 1, 1) NOT IN (${primaryAlphabet.split('').map(() => '?').join(', ')}))`;
                    values.push(...primaryAlphabet.split(''));
                } else {
                    query += ` AND ${language} LIKE ?`;
                    values.push(`${params.letter}%`);
                }
            }
        }

        // Sort
        const sortField = (params.sortBy || 'ENGLISH').toUpperCase();
        const sortOrder = params.sortOrder === 'DESC' ? 'DESC' : 'ASC';
        const allowedSortFields = ['ENGLISH', 'FRENCH', 'ARABIC', 'TERMID', 'LASTUPDATE'];
        const finalSortField = allowedSortFields.includes(sortField) ? sortField : 'ENGLISH';
        query += ` ORDER BY t.${finalSortField} COLLATE NOCASE ${sortOrder}`;

        // Note: NO LIMIT for export logic

        // Execute main query
        const terms = db_connection.prepare(query).all(...values);
        if (terms.length === 0) return [];

        const termIds = terms.map(t => t.TERMID);

        // 2. Fetch Relations in batches to avoid SQLite variable limit
        const BATCH_SIZE = 900;
        const allSeeAlso = [];
        const allCompareTo = [];
        const allSuperTopics = [];
        const allSubTopics = [];
        const allAttachments = [];
        const allChildSynonyms = [];
        const allParentSynonyms = [];

        for (let i = 0; i < termIds.length; i += BATCH_SIZE) {
            const batchIds = termIds.slice(i, i + BATCH_SIZE);
            const placeholders = batchIds.map(() => '?').join(',');

            // See Also
            const seeAlsoRows = db_connection.prepare(`
        SELECT s.TERMID as SOURCE_ID, t.* 
        FROM seealso s JOIN term t ON s.SEEALSO = t.TERMID 
        WHERE s.TERMID IN (${placeholders})
      `).all(...batchIds);
            allSeeAlso.push(...seeAlsoRows);

            // Compare To
            const compareToRows = db_connection.prepare(`
        SELECT c.TERMID as SOURCE_ID, t.* 
        FROM compareto c JOIN term t ON c.COMPARETO = t.TERMID 
        WHERE c.TERMID IN (${placeholders})
      `).all(...batchIds);
            allCompareTo.push(...compareToRows);

            // Super Topics (this term is sub topic OF these super topics)
            const superTopicRows = db_connection.prepare(`
        SELECT st.TERMID as SOURCE_ID, t.* 
        FROM supertopicof st JOIN term t ON st.SUPERTOPICOF = t.TERMID 
        WHERE st.TERMID IN (${placeholders})
      `).all(...batchIds);
            allSuperTopics.push(...superTopicRows);

            // Sub Topics (these terms are sub topics OF this term)
            const subTopicRows = db_connection.prepare(`
        SELECT st.SUPERTOPICOF as SOURCE_ID, t.* 
        FROM supertopicof st JOIN term t ON st.TERMID = t.TERMID 
        WHERE st.SUPERTOPICOF IN (${placeholders})
      `).all(...batchIds);
            allSubTopics.push(...subTopicRows);

            // Attachments
            const attachmentRows = db_connection.prepare(`
        SELECT * FROM attached WHERE TERMID IN (${placeholders})
      `).all(...batchIds);
            allAttachments.push(...attachmentRows);

            // Synonyms 1: Children (Terms that point TO the current batch terms)
            const childRows = db_connection.prepare(`
        SELECT * FROM term WHERE SYNONYMOF IN (${placeholders}) AND deleted = 0
      `).all(...batchIds);
            allChildSynonyms.push(...childRows);

            // Synonyms 2: Parents (Terms that the current batch terms point TO)
            // Find parent IDs first
            const parentIdsToFetch = db_connection.prepare(`
        SELECT DISTINCT SYNONYMOF FROM term WHERE TERMID IN (${placeholders}) AND SYNONYMOF > 0
      `).all(...batchIds).map(r => r.SYNONYMOF);

            if (parentIdsToFetch.length > 0) {
                const parentPlaceholders = parentIdsToFetch.map(() => '?').join(',');
                const parentRows = db_connection.prepare(`
            SELECT * FROM term WHERE TERMID IN (${parentPlaceholders})
         `).all(...parentIdsToFetch);
                allParentSynonyms.push(...parentRows);
            }
        }

        // 3. Map relations back to terms
        // Create lookup maps for performance
        const seeAlsoMap = new Map();
        allSeeAlso.forEach(r => {
            if (!seeAlsoMap.has(r.SOURCE_ID)) seeAlsoMap.set(r.SOURCE_ID, []);
            seeAlsoMap.get(r.SOURCE_ID).push(r);
        });

        const compareToMap = new Map();
        allCompareTo.forEach(r => {
            if (!compareToMap.has(r.SOURCE_ID)) compareToMap.set(r.SOURCE_ID, []);
            compareToMap.get(r.SOURCE_ID).push(r);
        });

        const superToMap = new Map();
        allSuperTopics.forEach(r => {
            if (!superToMap.has(r.SOURCE_ID)) superToMap.set(r.SOURCE_ID, []);
            superToMap.get(r.SOURCE_ID).push(r);
        });

        const subToMap = new Map();
        allSubTopics.forEach(r => {
            if (!subToMap.has(r.SOURCE_ID)) subToMap.set(r.SOURCE_ID, []);
            subToMap.get(r.SOURCE_ID).push(r);
        });

        const attachmentMap = new Map();
        allAttachments.forEach(r => {
            if (!attachmentMap.has(r.TERMID)) attachmentMap.set(r.TERMID, []);
            attachmentMap.get(r.TERMID).push(r);
        });

        const childrenByParent = new Map();
        allChildSynonyms.forEach(r => {
            if (!childrenByParent.has(r.SYNONYMOF)) childrenByParent.set(r.SYNONYMOF, []);
            childrenByParent.get(r.SYNONYMOF).push(r);
        });

        const parentsById = new Map();
        allParentSynonyms.forEach(r => {
            parentsById.set(r.TERMID, r);
        });

        // 4. Enrich terms
        return terms.map(term => {
            const id = term.TERMID;
            const synonyms = [];

            // Add Children (if I am Parent)
            if (childrenByParent.has(id)) {
                synonyms.push(...childrenByParent.get(id));
            }

            // Add Parent (if I am Child)
            if (term.SYNONYMOF > 0 && parentsById.has(term.SYNONYMOF)) {
                synonyms.push(parentsById.get(term.SYNONYMOF));
            }

            return {
                synonyms: synonyms,
                ...term,
                seeAlso: seeAlsoMap.get(id) || [],
                compareTo: compareToMap.get(id) || [],
                superTopicOf: subToMap.get(id) || [], // Careful with naming: "Super Topic Of" means "This term is super topic of X". We fetched X where SUPERTOPICOF = this.id. So using subToMap (fetched where SUPERTOPICOF = id) is correct.
                subTopicOf: superToMap.get(id) || [], // "Sub Topic Of" means "This term is sub topic of Y". We fetched Y where TERMID = this.id in supertopicof join. Wait.
                // Let's re-verify specific DB logic. 
                // supertopicof table: TERMID, SUPERTOPICOF.
                // relationDb.getSuperTopics(id) -> SELECT ... WHERE s.TERMID = id (Wait, getSuperTopics returns the PARENTS?)
                // Let's check relationDb again. 
                // getSuperTopics query: SELECT ... FROM supertopicof s JOIN term t ON s.TERMID = t.TERMID WHERE s.SUPERTOPICOF = ?
                // This query fetches terms that have the input ID as their super topic. (i.e. children of input). 
                // Logic in getSuperTopics name is confusing.
                // Let's look at getById again:
                // superTopicOf: subTopics (fetched where SUPERTOPICOF = id). This lists CHILDREN.
                // subTopicOf: superTopics (fetched where WHERE s.TERMID = t.TERMID ... wait.
                // In getById: 
                // superTopics (var) = SELECT ... WHERE s.SUPERTOPICOF = ?. This selects TERMS (t) where t.TERMID is linked to current via SUPERTOPICOF=current. So t is CHILD.
                // The property name in return is `subTopicOf: superTopics`. This seems backwards or I am misreading.
                // Let's look at the mapping I wrote above in exportAll.

                // My exportAll Logic:
                // superTopicRows (SOURCE_ID=s.TERMID) -> WHERE s.TERMID IN (ids).
                // This finds rows where THIS term is the child (TERMID). It joins `term t ON s.SUPERTOPICOF = t.TERMID`. So it fetches the PARENT. 
                // So `superTopicRows` contains PARENTS.
                // `subTopicOf` field should contain PARENTS (This term IS A SUB TOPIC OF...).

                // subTopicRows (SOURCE_ID=s.SUPERTOPICOF) -> WHERE s.SUPERTOPICOF IN (ids).
                // This finds rows where THIS term is the parent. It joins `term t ON s.TERMID = t.TERMID`. So it fetches the CHILD.
                // `superTopicOf` field should contain CHILDREN (This term IS A SUPER TOPIC OF...).

                // So:
                // term.subTopicOf = PARENTS (superToMap)
                // term.superTopicOf = CHILDREN (subToMap)

                subTopicOf: superToMap.get(id) || [],
                attachments: attachmentMap.get(id) || []
            };
        });
    }
};

// ATTACHMENT operations
const attachmentDb = {
    getAll: (termId) => {
        let query = 'SELECT * FROM attached';
        const params = [];
        if (termId) {
            query += ' WHERE TERMID = ?';
            params.push(termId);
        }
        return db_connection.prepare(query).all(...params);
    },
    create: (data) => {
        const columns = Object.keys(data);
        const placeholders = columns.map(() => '?').join(', ');
        const query = `INSERT INTO attached (${columns.join(', ')}) VALUES (${placeholders})`;
        const info = db_connection.prepare(query).run(...Object.values(data));
        return { ...data, ATTACHEDID: info.lastInsertRowid };
    },
    delete: (id) => {
        const info = db_connection.prepare('DELETE FROM attached WHERE ATTACHEDID = ?').run(id);
        return info.changes > 0;
    }
};

// RELATIONSHIP operations
const relationDb = {
    // See Also
    getSeeAlso: (termId) => {
        return db_connection.prepare(`
      SELECT t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC
      FROM seealso s
      JOIN term t ON s.SEEALSO = t.TERMID
      WHERE s.TERMID = ?
    `).all(termId);
    },
    addSeeAlso: (termId, seeAlsoId) => {
        return db_connection.prepare('INSERT OR IGNORE INTO seealso (TERMID, SEEALSO) VALUES (?, ?)').run(termId, seeAlsoId);
    },
    removeSeeAlso: (termId, seeAlsoId) => {
        return db_connection.prepare('DELETE FROM seealso WHERE TERMID = ? AND SEEALSO = ?').run(termId, seeAlsoId);
    },

    // Compare To
    getCompareTo: (termId) => {
        return db_connection.prepare(`
      SELECT t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC
      FROM compareto c
      JOIN term t ON c.COMPARETO = t.TERMID
      WHERE c.TERMID = ?
    `).all(termId);
    },
    addCompareTo: (termId, compareToId) => {
        return db_connection.prepare('INSERT OR IGNORE INTO compareto (TERMID, COMPARETO) VALUES (?, ?)').run(termId, compareToId);
    },
    removeCompareTo: (termId, compareToId) => {
        return db_connection.prepare('DELETE FROM compareto WHERE TERMID = ? AND COMPARETO = ?').run(termId, compareToId);
    },

    // Super Topic
    getSuperTopics: (termId) => {
        return db_connection.prepare(`
      SELECT t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC
      FROM supertopicof s
      JOIN term t ON s.TERMID = t.TERMID
      WHERE s.SUPERTOPICOF = ?
    `).all(termId);
    },
    getSubTopics: (termId) => {
        return db_connection.prepare(`
      SELECT t.TERMID, t.ENGLISH, t.FRENCH, t.ARABIC
      FROM supertopicof s
      JOIN term t ON s.SUPERTOPICOF = t.TERMID
      WHERE s.TERMID = ?
    `).all(termId);
    }
};

// APPENDIX operations
const appendixDb = {
    getAll: () => {
        const query = `
      SELECT a.*, (SELECT COUNT(*) FROM term t WHERE t.APPENDIXID = a.APPENDIXID AND t.deleted = 0) as termCount
      FROM appendix a
      ORDER BY a.APPENDIXORDER ASC
    `;
        return db_connection.prepare(query).all();
    },

    getById: (id, params = {}) => {
        const appendix = db_connection.prepare('SELECT * FROM appendix WHERE APPENDIXID = ?').get(id);
        if (!appendix) return null;

        const termsResult = termDb.getAll({ ...params, appendixId: id });
        return { ...appendix, terms: termsResult.data, pagination: termsResult.pagination };
    },

    create: (data) => {
        const columns = Object.keys(data);
        const placeholders = columns.map(() => '?').join(', ');
        const query = `INSERT INTO appendix (${columns.join(', ')}) VALUES (${placeholders})`;
        const info = db_connection.prepare(query).run(...Object.values(data));
        return { ...data, APPENDIXID: info.lastInsertRowid };
    },

    update: (id, data) => {
        const columns = Object.keys(data);
        const setClause = columns.map(col => `${col} = ?`).join(', ');
        const query = `UPDATE appendix SET ${setClause} WHERE APPENDIXID = ?`;
        const info = db_connection.prepare(query).run(...Object.values(data), id);
        return info.changes > 0 ? { ...data, APPENDIXID: id } : null;
    },

    delete: (id) => {
        const info = db_connection.prepare('DELETE FROM appendix WHERE APPENDIXID = ?').run(id);
        return info.changes > 0;
    }
};

// BROWSE operations
const browseDb = {
    getLetterCounts: (language = 'ENGLISH', appendixId = 'main') => {
        const lang = language.toUpperCase();
        const appId = appendixId === 'main' ? 0 : parseInt(appendixId);
        const allowedLangs = ['ENGLISH', 'FRENCH', 'ARABIC'];
        if (!allowedLangs.includes(lang)) return [];

        const primaryAlphabet = lang === 'ARABIC'
            ? 'اأبتثجحخدذرزسشصضطظعغفقكلمنهويABCDEFGHIJKLMNOPQRSTUVWXYZ'
            : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

        const query = `
      SELECT 
        CASE 
          WHEN UPPER(SUBSTR(${lang}, 1, 1)) IN (${primaryAlphabet.split('').map(() => '?').join(', ')})
          THEN UPPER(SUBSTR(${lang}, 1, 1))
          ELSE '#'
        END as letter,
        COUNT(*) as count
      FROM term
      WHERE APPENDIXID = ? AND deleted = 0 AND ${lang} IS NOT NULL AND ${lang} != ''
      GROUP BY letter
      ORDER BY letter ASC
    `;
        return db_connection.prepare(query).all(...primaryAlphabet.split(''), appId);
    }
};

// STATS
const getStats = () => {
    const totalTerms = db_connection.prepare('SELECT COUNT(*) as count FROM term WHERE deleted = 0').get().count;
    const totalAppendixes = db_connection.prepare('SELECT COUNT(*) as count FROM appendix').get().count;
    const totalAttachments = db_connection.prepare('SELECT COUNT(*) as count FROM attached').get().count;

    const totalDefinitions = db_connection.prepare(`
    SELECT COUNT(*) as count FROM term 
    WHERE deleted = 0 AND (
      (ENGLISHDEFINITION IS NOT NULL AND ENGLISHDEFINITION != '') OR 
      (FRENCHDEFINITION IS NOT NULL AND FRENCHDEFINITION != '') OR 
      (ARABICDEFINITION IS NOT NULL AND ARABICDEFINITION != '')
    )
  `).get().count;

    const totalAcronyms = db_connection.prepare(`
    SELECT COUNT(*) as count FROM term 
    WHERE deleted = 0 AND (
      (ENGLISHACRONYM IS NOT NULL AND ENGLISHACRONYM != '') OR 
      (FRENCHACRONYM IS NOT NULL AND FRENCHACRONYM != '') OR 
      (ARABICACRONYM IS NOT NULL AND ARABICACRONYM != '')
    )
  `).get().count;

    const totalSynonyms = db_connection.prepare('SELECT COUNT(*) as count FROM term WHERE deleted = 0 AND SYNONYMOF > 0').get().count;
    const totalSeeAlso = db_connection.prepare('SELECT COUNT(*) as count FROM seealso').get().count;
    const totalCompareTo = db_connection.prepare('SELECT COUNT(*) as count FROM compareto').get().count;
    const totalTopics = db_connection.prepare('SELECT COUNT(*) as count FROM supertopicof').get().count;

    return {
        totalTerms,
        totalAppendixes,
        totalAttachments,
        totalDefinitions,
        totalAcronyms,
        totalSynonyms,
        totalSeeAlso,
        totalCompareTo,
        totalTopics,
        totalRelations: totalSeeAlso + totalCompareTo + totalTopics + totalSynonyms
    };
};


const getFullExport = () => {
    const db = db_connection;
    const exportData = [];

    // Metadata
    exportData.push({ type: "header", version: "4.7.0", comment: "Export to JSON plugin for PHPMyAdmin" });
    exportData.push({ type: "database", name: "dic_db" });

    // Tables to export
    const tableNames = ['appendix', 'term', 'attached', 'compareto', 'seealso', 'supertopicof'];

    for (const tableName of tableNames) {
        // We only export non-deleted terms
        let query = `SELECT * FROM ${tableName}`;
        if (tableName === 'term') {
            query += ' WHERE deleted = 0';
        }

        const data = db.prepare(query).all();
        exportData.push({
            type: "table",
            name: tableName,
            database: "dic_db",
            data: data
        });
    }

    return exportData;
};

const importData = (jsonData) => {
    const db = db_connection;

    const insertAppendix = db.prepare('INSERT OR REPLACE INTO appendix (APPENDIXID, ENGLISHAPPENDIX, FRENCHAPPENDIX, ARABICAPPENDIX, APPENDIXORDER) VALUES (?, ?, ?, ?, ?)');
    const insertTerm = db.prepare(`
    INSERT OR REPLACE INTO term (
      TERMID, ENGLISH, FRENCH, ARABIC, ENGLISHSOCALLED, FRENCHSOCALLED, ARABICSOCALLED,
      ENGLISHDEFINITION, FRENCHDEFINITION, ARABICDEFINITION, SYNONYMOF,
      ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM,
      ENGLISHDEFINITIONNBR, FRENCHDEFINITIONNBR, ARABICDEFINITIONNBR,
      APPENDIXID, ORIGIN, REFERENCE, DELETED, LASTUPDATE, PERSONID
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
    const insertCompare = db.prepare('INSERT OR REPLACE INTO compareto (TERMID, COMPARETO) VALUES (?, ?)');
    const insertSeeAlso = db.prepare('INSERT OR REPLACE INTO seealso (TERMID, SEEALSO) VALUES (?, ?)');
    const insertAttached = db.prepare(`
    INSERT OR REPLACE INTO attached (
      ATTACHEDID, ENGLISHTITLE, FRENCHTITLE, ARABICTITLE,
      ENGLISHLINK, FRENCHLINK, ARABICLINK, WIDTH, TERMID, TIME, PERSONID
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
    const insertSuperTopic = db.prepare('INSERT OR REPLACE INTO supertopicof (TERMID, SUPERTOPICOF) VALUES (?, ?)');

    const importTransaction = db.transaction((data) => {
        let importedCount = 0;
        for (const entry of data) {
            if (entry.type === 'table') {
                for (const row of entry.data) {
                    switch (entry.name) {
                        case 'appendix':
                            insertAppendix.run(row.APPENDIXID, row.ENGLISHAPPENDIX, row.FRENCHAPPENDIX, row.ARABICAPPENDIX, row.APPENDIXORDER);
                            break;
                        case 'term':
                            insertTerm.run(
                                row.TERMID, row.ENGLISH, row.FRENCH, row.ARABIC, row.ENGLISHSOCALLED, row.FRENCHSOCALLED, row.ARABICSOCALLED,
                                row.ENGLISHDEFINITION, row.FRENCHDEFINITION, row.ARABICDEFINITION, row.SYNONYMOF,
                                row.ENGLISHACRONYM, row.FRENCHACRONYM, row.ARABICACRONYM,
                                row.ENGLISHDEFINITIONNBR || 0, row.FRENCHDEFINITIONNBR || 0, row.ARABICDEFINITIONNBR || 0,
                                row.APPENDIXID || 0, row.ORIGIN, row.REFERENCE, row.DELETED || 0, row.LASTUPDATE, row.PERSONID || 'ADMIN'
                            );
                            importedCount++;
                            break;
                        case 'compareto':
                            insertCompare.run(row.TERMID, row.COMPARETO);
                            break;
                        case 'seealso':
                            insertSeeAlso.run(row.TERMID, row.SEEALSO);
                            break;
                        case 'supertopicof':
                            insertSuperTopic.run(row.TERMID, row.SUPERTOPICOF);
                            break;
                        case 'attached':
                            insertAttached.run(
                                row.ATTACHEDID, row.ENGLISHTITLE, row.FRENCHTITLE, row.ARABICTITLE,
                                row.ENGLISHLINK, row.FRENCHLINK, row.ARABICLINK, row.WIDTH, row.TERMID, row.TIME, row.PERSONID || 'ADMIN'
                            );
                            break;
                    }
                }
            }
        }
        return importedCount;
    });

    return importTransaction(jsonData);
};

module.exports = {
    termDb,
    appendixDb,
    browseDb,
    attachmentDb,
    relationDb,
    getStats,
    getFullExport,
    importData,
    db: db_connection
};
