import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import ExcelJS from 'exceljs';
import { query, transaction, queryWithConnection } from '../db.js';

const router = express.Router();

// Configure multer for import file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/imports';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'import-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.sql', '.json', '.xlsx'];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed: .sql, .json, .xlsx'));
    }
  }
});

// ==================== SQL PARSER ====================

function parseSQLInserts(sqlContent) {
  const results = {
    term: [],
    appendix: [],
    attached: [],
    seealso: [],
    compareto: [],
    supertopicof: []
  };

  // Remove comments
  let cleanSQL = sqlContent
    .replace(/--.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim();

  // Match INSERT statements
  const insertRegex = /INSERT\s+INTO\s+[`"']?(\w+)[`"']?\s*\(([^)]+)\)\s*VALUES\s*([\s\S]*?)(?=;|INSERT|$)/gi;
  
  let match;
  while ((match = insertRegex.exec(cleanSQL)) !== null) {
    const tableName = match[1].toLowerCase();
    const columnsStr = match[2];
    const valuesStr = match[3];

    if (!results.hasOwnProperty(tableName)) {
      continue;
    }

    // Parse column names
    const columns = columnsStr
      .split(',')
      .map(col => col.trim().replace(/[`"']/g, '').toUpperCase());

    // Parse values - handle multiple value sets
    const valuesSets = parseValuesSets(valuesStr);

    valuesSets.forEach(valuesArray => {
      const row = {};
      columns.forEach((col, index) => {
        if (index < valuesArray.length) {
          row[col] = valuesArray[index];
        }
      });
      results[tableName].push(row);
    });
  }

  return results;
}

function parseValuesSets(valuesStr) {
  const sets = [];
  let current = '';
  let inString = false;
  let stringChar = '';
  let parenDepth = 0;
  let escaped = false;

  for (let i = 0; i < valuesStr.length; i++) {
    const char = valuesStr[i];

    if (escaped) {
      current += char;
      escaped = false;
      continue;
    }

    if (char === '\\') {
      escaped = true;
      current += char;
      continue;
    }

    if (!inString && (char === "'" || char === '"')) {
      inString = true;
      stringChar = char;
      current += char;
      continue;
    }

    if (inString && char === stringChar) {
      inString = false;
      current += char;
      continue;
    }

    if (!inString) {
      if (char === '(') {
        if (parenDepth === 0) {
          current = '';
        } else {
          current += char;
        }
        parenDepth++;
        continue;
      }

      if (char === ')') {
        parenDepth--;
        if (parenDepth === 0) {
          const values = parseValuesArray(current);
          sets.push(values);
          current = '';
        } else {
          current += char;
        }
        continue;
      }
    }

    if (parenDepth > 0) {
      current += char;
    }
  }

  return sets;
}

function parseValuesArray(valuesStr) {
  const values = [];
  let current = '';
  let inString = false;
  let stringChar = '';
  let escaped = false;

  for (let i = 0; i < valuesStr.length; i++) {
    const char = valuesStr[i];

    if (escaped) {
      current += char;
      escaped = false;
      continue;
    }

    if (char === '\\') {
      escaped = true;
      continue;
    }

    if (!inString && (char === "'" || char === '"')) {
      inString = true;
      stringChar = char;
      continue;
    }

    if (inString && char === stringChar) {
      inString = false;
      continue;
    }

    if (!inString && char === ',') {
      values.push(parseValue(current.trim()));
      current = '';
      continue;
    }

    current += char;
  }

  if (current.trim()) {
    values.push(parseValue(current.trim()));
  }

  return values;
}

function parseValue(value) {
  if (value.toUpperCase() === 'NULL') {
    return null;
  }
  if (value.match(/^\d+$/)) {
    return parseInt(value);
  }
  if (value.match(/^\d+\.\d+$/)) {
    return parseFloat(value);
  }
  return value;
}

// ==================== JSON PARSER ====================

function parseJSONData(jsonContent) {
  const data = JSON.parse(jsonContent);
  
  const results = {
    term: [],
    appendix: [],
    attached: [],
    seealso: [],
    compareto: [],
    supertopicof: []
  };

  // Handle different JSON structures
  if (Array.isArray(data)) {
    // If it's an array, assume it's terms
    results.term = normalizeTerms(data);
  } else if (typeof data === 'object') {
    // If it's an object, look for specific keys
    if (data.terms) results.term = normalizeTerms(data.terms);
    if (data.term) results.term = normalizeTerms(data.term);
    if (data.appendixes) results.appendix = normalizeAppendixes(data.appendixes);
    if (data.appendix) results.appendix = normalizeAppendixes(data.appendix);
    if (data.attached) results.attached = normalizeAttached(data.attached);
    if (data.attachments) results.attached = normalizeAttached(data.attachments);
    if (data.seealso) results.seealso = normalizeRelationship(data.seealso, 'SEEALSO');
    if (data.seeAlso) results.seealso = normalizeRelationship(data.seeAlso, 'SEEALSO');
    if (data.compareto) results.compareto = normalizeRelationship(data.compareto, 'COMPARETO');
    if (data.compareTo) results.compareto = normalizeRelationship(data.compareTo, 'COMPARETO');
    if (data.supertopicof) results.supertopicof = normalizeSuperTopic(data.supertopicof);
    if (data.superTopicOf) results.supertopicof = normalizeSuperTopic(data.superTopicOf);
  }

  return results;
}

function normalizeTerms(terms) {
  return terms.map(term => {
    const normalized = {};
    Object.keys(term).forEach(key => {
      normalized[key.toUpperCase()] = term[key];
    });
    return normalized;
  });
}

function normalizeAppendixes(appendixes) {
  return appendixes.map(app => {
    const normalized = {};
    Object.keys(app).forEach(key => {
      normalized[key.toUpperCase()] = app[key];
    });
    return normalized;
  });
}

function normalizeAttached(attached) {
  return attached.map(att => {
    const normalized = {};
    Object.keys(att).forEach(key => {
      normalized[key.toUpperCase()] = att[key];
    });
    return normalized;
  });
}

function normalizeRelationship(relations, targetKey) {
  return relations.map(rel => {
    const normalized = {};
    Object.keys(rel).forEach(key => {
      normalized[key.toUpperCase()] = rel[key];
    });
    return normalized;
  });
}

function normalizeSuperTopic(relations) {
  return relations.map(rel => {
    const normalized = {};
    Object.keys(rel).forEach(key => {
      normalized[key.toUpperCase()] = rel[key];
    });
    return normalized;
  });
}

// ==================== EXCEL PARSER ====================

async function parseExcelData(filePath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const results = {
    term: [],
    appendix: [],
    attached: [],
    seealso: [],
    compareto: [],
    supertopicof: []
  };

  // Sheet name mappings
  const sheetMappings = {
    'terms': 'term',
    'term': 'term',
    'appendixes': 'appendix',
    'appendix': 'appendix',
    'attached': 'attached',
    'attachments': 'attached',
    'seealso': 'seealso',
    'see also': 'seealso',
    'see_also': 'seealso',
    'compareto': 'compareto',
    'compare to': 'compareto',
    'compare_to': 'compareto',
    'supertopicof': 'supertopicof',
    'super topic of': 'supertopicof',
    'super_topic_of': 'supertopicof',
    'supertopic': 'supertopicof'
  };

  workbook.eachSheet((worksheet, sheetId) => {
    const sheetName = worksheet.name.toLowerCase().trim();
    const targetTable = sheetMappings[sheetName];

    if (!targetTable) {
      // If no mapping found, assume first sheet is terms
      if (sheetId === 1) {
        results.term = parseExcelSheet(worksheet);
      }
      return;
    }

    results[targetTable] = parseExcelSheet(worksheet);
  });

  return results;
}

function parseExcelSheet(worksheet) {
  const rows = [];
  let headers = [];

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) {
      // First row is headers
      headers = row.values.slice(1).map(h => {
        if (h && typeof h === 'string') {
          return h.toUpperCase().trim();
        }
        return '';
      });
      return;
    }

    const rowData = {};
    row.values.slice(1).forEach((value, index) => {
      if (headers[index]) {
        // Handle Excel cell values
        if (value && typeof value === 'object') {
          if (value.text) {
            rowData[headers[index]] = value.text;
          } else if (value.result !== undefined) {
            rowData[headers[index]] = value.result;
          } else {
            rowData[headers[index]] = value.toString();
          }
        } else {
          rowData[headers[index]] = value !== undefined ? value : null;
        }
      }
    });

    // Only add row if it has at least one non-empty value
    if (Object.values(rowData).some(v => v !== null && v !== '')) {
      rows.push(rowData);
    }
  });

  return rows;
}

// ==================== IMPORT ENDPOINTS ====================

// POST /api/import/preview - Preview import data without saving
router.post('/preview', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    let parsedData;

    try {
      if (ext === '.sql') {
        const content = fs.readFileSync(filePath, 'utf8');
        parsedData = parseSQLInserts(content);
      } else if (ext === '.json') {
        const content = fs.readFileSync(filePath, 'utf8');
        parsedData = parseJSONData(content);
      } else if (ext === '.xlsx') {
        parsedData = await parseExcelData(filePath);
      }
    } finally {
      // Clean up uploaded file
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Count records
    const summary = {
      term: parsedData.term.length,
      appendix: parsedData.appendix.length,
      attached: parsedData.attached.length,
      seealso: parsedData.seealso.length,
      compareto: parsedData.compareto.length,
      supertopicof: parsedData.supertopicof.length,
    };

    // Return preview with first few records of each type
    const preview = {
      term: parsedData.term.slice(0, 5),
      appendix: parsedData.appendix.slice(0, 5),
      attached: parsedData.attached.slice(0, 5),
      seealso: parsedData.seealso.slice(0, 5),
      compareto: parsedData.compareto.slice(0, 5),
      supertopicof: parsedData.supertopicof.slice(0, 5),
    };

    res.json({
      success: true,
      summary,
      preview,
      totalRecords: Object.values(summary).reduce((a, b) => a + b, 0)
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/import/execute - Execute the import
router.post('/execute', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { clearExisting } = req.body;
    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    let parsedData;

    try {
      if (ext === '.sql') {
        const content = fs.readFileSync(filePath, 'utf8');
        parsedData = parseSQLInserts(content);
      } else if (ext === '.json') {
        const content = fs.readFileSync(filePath, 'utf8');
        parsedData = parseJSONData(content);
      } else if (ext === '.xlsx') {
        parsedData = await parseExcelData(filePath);
      }
    } finally {
      // Clean up uploaded file
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    const results = await transaction(async (connection) => {
      const importResults = {
        term: { inserted: 0, errors: [] },
        appendix: { inserted: 0, errors: [] },
        attached: { inserted: 0, errors: [] },
        seealso: { inserted: 0, errors: [] },
        compareto: { inserted: 0, errors: [] },
        supertopicof: { inserted: 0, errors: [] },
      };

      // Clear existing data if requested
      if (clearExisting === 'true' || clearExisting === true) {
        await queryWithConnection(connection, 'DELETE FROM seealso');
        await queryWithConnection(connection, 'DELETE FROM compareto');
        await queryWithConnection(connection, 'DELETE FROM supertopicof');
        await queryWithConnection(connection, 'DELETE FROM attached');
        await queryWithConnection(connection, 'DELETE FROM term');
        await queryWithConnection(connection, 'DELETE FROM appendix');
      }

      // Import appendixes first
      for (const app of parsedData.appendix) {
        try {
          const sql = `
            INSERT INTO appendix (APPENDIXID, ENGLISHAPPENDIX, FRENCHAPPENDIX, ARABICAPPENDIX, APPENDIXORDER)
            VALUES (?, ?, ?, ?, ?)
          `;
          await queryWithConnection(connection, sql, [
            app.APPENDIXID || null,
            app.ENGLISHAPPENDIX || null,
            app.FRENCHAPPENDIX || null,
            app.ARABICAPPENDIX || null,
            app.APPENDIXORDER || 0
          ]);
          importResults.appendix.inserted++;
        } catch (err) {
          importResults.appendix.errors.push({
            data: app,
            error: err.message
          });
        }
      }

      // Import terms
      for (const term of parsedData.term) {
        try {
          const sql = `
            INSERT INTO term (
              TERMID, ENGLISH, FRENCH, ARABIC,
              ENGLISHDEFINITION, FRENCHDEFINITION, ARABICDEFINITION,
              ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM,
              ENGLISHSOCALLED, FRENCHSOCALLED, ARABICSOCALLED,
              ENGLISHDEFINITIONNBR, FRENCHDEFINITIONNBR, ARABICDEFINITIONNBR,
              SYNONYMOF, APPENDIXID
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `;
          await queryWithConnection(connection, sql, [
            term.TERMID || null,
            term.ENGLISH || null,
            term.FRENCH || null,
            term.ARABIC || null,
            term.ENGLISHDEFINITION || null,
            term.FRENCHDEFINITION || null,
            term.ARABICDEFINITION || null,
            term.ENGLISHACRONYM || null,
            term.FRENCHACRONYM || null,
            term.ARABICACRONYM || null,
            term.ENGLISHSOCALLED || null,
            term.FRENCHSOCALLED || null,
            term.ARABICSOCALLED || null,
            term.ENGLISHDEFINITIONNBR || null,
            term.FRENCHDEFINITIONNBR || null,
            term.ARABICDEFINITIONNBR || null,
            term.SYNONYMOF || null,
            term.APPENDIXID || 0
          ]);
          importResults.term.inserted++;
        } catch (err) {
          importResults.term.errors.push({
            data: { ENGLISH: term.ENGLISH, TERMID: term.TERMID },
            error: err.message
          });
        }
      }

      // Import attachments
      for (const att of parsedData.attached) {
        try {
          const sql = `
            INSERT INTO attached (ATTACHEDID, TERMID, ATTACHEDDATA, ATTACHEDTYPE)
            VALUES (?, ?, ?, ?)
          `;
          await queryWithConnection(connection, sql, [
            att.ATTACHEDID || null,
            att.TERMID,
            att.ATTACHEDDATA || null,
            att.ATTACHEDTYPE || null
          ]);
          importResults.attached.inserted++;
        } catch (err) {
          importResults.attached.errors.push({
            data: att,
            error: err.message
          });
        }
      }

      // Import see also relationships
      for (const sa of parsedData.seealso) {
        try {
          const sql = 'INSERT INTO seealso (TERMID, SEEALSO) VALUES (?, ?)';
          await queryWithConnection(connection, sql, [sa.TERMID, sa.SEEALSO]);
          importResults.seealso.inserted++;
        } catch (err) {
          importResults.seealso.errors.push({
            data: sa,
            error: err.message
          });
        }
      }

      // Import compare to relationships
      for (const ct of parsedData.compareto) {
        try {
          const sql = 'INSERT INTO compareto (TERMID, COMPARETO) VALUES (?, ?)';
          await queryWithConnection(connection, sql, [ct.TERMID, ct.COMPARETO]);
          importResults.compareto.inserted++;
        } catch (err) {
          importResults.compareto.errors.push({
            data: ct,
            error: err.message
          });
        }
      }

      // Import super topic relationships
      for (const st of parsedData.supertopicof) {
        try {
          const sql = 'INSERT INTO supertopicof (SUPERTOPIC, SUBTOPIC) VALUES (?, ?)';
          await queryWithConnection(connection, sql, [st.SUPERTOPIC, st.SUBTOPIC]);
          importResults.supertopicof.inserted++;
        } catch (err) {
          importResults.supertopicof.errors.push({
            data: st,
            error: err.message
          });
        }
      }

      return importResults;
    });

    // Calculate totals
    const totalInserted = Object.values(results).reduce((sum, r) => sum + r.inserted, 0);
    const totalErrors = Object.values(results).reduce((sum, r) => sum + r.errors.length, 0);

    res.json({
      success: true,
      message: 'Import completed',
      totalInserted,
      totalErrors,
      results
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/import/sql-direct - Execute raw SQL (admin only, use with caution)
router.post('/sql-direct', async (req, res, next) => {
  try {
    const { sql: sqlStatements } = req.body;

    if (!sqlStatements) {
      return res.status(400).json({ error: 'SQL statements required' });
    }

    // Split by semicolon and filter empty statements
    const statements = sqlStatements
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && s.toUpperCase().startsWith('INSERT'));

    if (statements.length === 0) {
      return res.status(400).json({ error: 'No valid INSERT statements found' });
    }

    const results = await transaction(async (connection) => {
      let executed = 0;
      const errors = [];

      for (const stmt of statements) {
        try {
          await queryWithConnection(connection, stmt + ';');
          executed++;
        } catch (err) {
          errors.push({
            statement: stmt.substring(0, 100) + '...',
            error: err.message
          });
        }
      }

      return { executed, errors };
    });

    res.json({
      success: true,
      message: 'SQL execution completed',
      statementsExecuted: results.executed,
      errors: results.errors
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/import/template/:format - Download import template
router.get('/template/:format', async (req, res, next) => {
  try {
    const { format } = req.params;

    if (format === 'json') {
      const template = {
        terms: [
          {
            ENGLISH: "Example Term",
            FRENCH: "Terme Exemple",
            ARABIC: "مصطلح مثال",
            ENGLISHDEFINITION: "Definition in English",
            FRENCHDEFINITION: "Définition en français",
            ARABICDEFINITION: "التعريف بالعربية",
            ENGLISHACRONYM: "ET",
            FRENCHACRONYM: "TE",
            ARABICACRONYM: "م.م",
            ENGLISHSOCALLED: "Also known as",
            FRENCHSOCALLED: "Aussi appelé",
            ARABICSOCALLED: "يسمى أيضا",
            APPENDIXID: 0
          }
        ],
        appendixes: [
          {
            ENGLISHAPPENDIX: "Appendix Name",
            FRENCHAPPENDIX: "Nom de l'annexe",
            ARABICAPPENDIX: "اسم الملحق",
            APPENDIXORDER: 1
          }
        ],
        seealso: [
          { TERMID: 1, SEEALSO: 2 }
        ],
        compareto: [
          { TERMID: 1, COMPARETO: 3 }
        ],
        supertopicof: [
          { SUPERTOPIC: 1, SUBTOPIC: 4 }
        ]
      };

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=dictionary-template.json');
      res.send(JSON.stringify(template, null, 2));

    } else if (format === 'xlsx') {
      const workbook = new ExcelJS.Workbook();
      
      // Terms sheet
      const termsSheet = workbook.addWorksheet('terms');
      termsSheet.columns = [
        { header: 'ENGLISH', key: 'ENGLISH', width: 30 },
        { header: 'FRENCH', key: 'FRENCH', width: 30 },
        { header: 'ARABIC', key: 'ARABIC', width: 30 },
        { header: 'ENGLISHDEFINITION', key: 'ENGLISHDEFINITION', width: 50 },
        { header: 'FRENCHDEFINITION', key: 'FRENCHDEFINITION', width: 50 },
        { header: 'ARABICDEFINITION', key: 'ARABICDEFINITION', width: 50 },
        { header: 'ENGLISHACRONYM', key: 'ENGLISHACRONYM', width: 15 },
        { header: 'FRENCHACRONYM', key: 'FRENCHACRONYM', width: 15 },
        { header: 'ARABICACRONYM', key: 'ARABICACRONYM', width: 15 },
        { header: 'ENGLISHSOCALLED', key: 'ENGLISHSOCALLED', width: 30 },
        { header: 'FRENCHSOCALLED', key: 'FRENCHSOCALLED', width: 30 },
        { header: 'ARABICSOCALLED', key: 'ARABICSOCALLED', width: 30 },
        { header: 'APPENDIXID', key: 'APPENDIXID', width: 12 },
      ];
      termsSheet.addRow({
        ENGLISH: 'Example Term',
        FRENCH: 'Terme Exemple',
        ARABIC: 'مصطلح مثال',
        ENGLISHDEFINITION: 'Definition in English',
        FRENCHDEFINITION: 'Définition en français',
        ARABICDEFINITION: 'التعريف بالعربية',
        ENGLISHACRONYM: 'ET',
        FRENCHACRONYM: 'TE',
        ARABICACRONYM: 'م.م',
        APPENDIXID: 0
      });

      // Appendix sheet
      const appendixSheet = workbook.addWorksheet('appendix');
      appendixSheet.columns = [
        { header: 'APPENDIXID', key: 'APPENDIXID', width: 12 },
        { header: 'ENGLISHAPPENDIX', key: 'ENGLISHAPPENDIX', width: 30 },
        { header: 'FRENCHAPPENDIX', key: 'FRENCHAPPENDIX', width: 30 },
        { header: 'ARABICAPPENDIX', key: 'ARABICAPPENDIX', width: 30 },
        { header: 'APPENDIXORDER', key: 'APPENDIXORDER', width: 15 },
      ];

      // SeeAlso sheet
      const seeAlsoSheet = workbook.addWorksheet('seealso');
      seeAlsoSheet.columns = [
        { header: 'TERMID', key: 'TERMID', width: 12 },
        { header: 'SEEALSO', key: 'SEEALSO', width: 12 },
      ];

      // CompareTo sheet
      const compareToSheet = workbook.addWorksheet('compareto');
      compareToSheet.columns = [
        { header: 'TERMID', key: 'TERMID', width: 12 },
        { header: 'COMPARETO', key: 'COMPARETO', width: 12 },
      ];

      // SuperTopicOf sheet
      const superTopicSheet = workbook.addWorksheet('supertopicof');
      superTopicSheet.columns = [
        { header: 'SUPERTOPIC', key: 'SUPERTOPIC', width: 12 },
        { header: 'SUBTOPIC', key: 'SUBTOPIC', width: 12 },
      ];

      // Style headers
      [termsSheet, appendixSheet, seeAlsoSheet, compareToSheet, superTopicSheet].forEach(sheet => {
        sheet.getRow(1).font = { bold: true };
        sheet.getRow(1).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE0E0E0' }
        };
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=dictionary-template.xlsx');
      
      await workbook.xlsx.write(res);
      res.end();

    } else if (format === 'sql') {
      const template = `-- Multilingual Dictionary Import Template
-- ==========================================

-- Appendixes (import first)
INSERT INTO appendix (APPENDIXID, ENGLISHAPPENDIX, FRENCHAPPENDIX, ARABICAPPENDIX, APPENDIXORDER)
VALUES (1, 'Appendix Name', 'Nom annexe', 'اسم الملحق', 1);

-- Terms
INSERT INTO term (
  ENGLISH, FRENCH, ARABIC,
  ENGLISHDEFINITION, FRENCHDEFINITION, ARABICDEFINITION,
  ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM,
  ENGLISHSOCALLED, FRENCHSOCALLED, ARABICSOCALLED,
  APPENDIXID
) VALUES (
  'Example Term', 'Terme Exemple', 'مصطلح مثال',
  'Definition in English', 'Définition en français', 'التعريف بالعربية',
  'ET', 'TE', 'م.م',
  'Also known as', 'Aussi appelé', 'يسمى أيضا',
  0
);

-- See Also relationships (after terms are imported)
-- INSERT INTO seealso (TERMID, SEEALSO) VALUES (1, 2);

-- Compare To relationships
-- INSERT INTO compareto (TERMID, COMPARETO) VALUES (1, 3);

-- Super Topic Of relationships
-- INSERT INTO supertopicof (SUPERTOPIC, SUBTOPIC) VALUES (1, 4);
`;

      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', 'attachment; filename=dictionary-template.sql');
      res.send(template);

    } else {
      return res.status(400).json({ error: 'Invalid format. Use: json, xlsx, or sql' });
    }
  } catch (error) {
    next(error);
  }
});

// GET /api/import/stats - Get current database statistics
router.get('/stats', async (req, res, next) => {
  try {
    const stats = {};
    
    const tables = ['term', 'appendix', 'attached', 'seealso', 'compareto', 'supertopicof'];
    
    for (const table of tables) {
      const result = await query('SELECT COUNT(*) as count FROM ' + table);
      stats[table] = result[0].count;
    }
    
    // Get terms by appendix
    const appendixStats = await query(`
      SELECT 
        COALESCE(a.ENGLISHAPPENDIX, 'Main Dictionary') as name,
        COUNT(t.TERMID) as count
      FROM term t
      LEFT JOIN appendix a ON t.APPENDIXID = a.APPENDIXID
      GROUP BY t.APPENDIXID, a.ENGLISHAPPENDIX
      ORDER BY count DESC
    `);
    
    res.json({
      totals: stats,
      byAppendix: appendixStats,
      totalRecords: Object.values(stats).reduce((a, b) => a + b, 0)
    });
  } catch (error) {
    next(error);
  }
});

export default router;
