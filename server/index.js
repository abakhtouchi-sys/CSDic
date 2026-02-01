const express = require('express');
const cors = require('cors');
const path = require('path');

const multer = require('multer');
const fs = require('fs-extra');
const { termDb, appendixDb, browseDb, attachmentDb, relationDb, getStats, getFullExport, importData } = require('./database/db');

const upload = multer({ dest: 'uploads/' });

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// ============ TERMS API ============
app.get('/api/terms/search/advanced', (req, res) => {
  try {
    const result = termDb.advancedSearch(req.query);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/terms', (req, res) => {
  try {
    const result = termDb.getAll(req.query);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/terms/export', (req, res) => {
  try {
    const result = termDb.exportAll(req.query);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/terms/browse', (req, res) => {
  try {
    const { language = 'ENGLISH', appendixId = 'main' } = req.query;
    const counts = browseDb.getLetterCounts(language, appendixId);
    res.json(counts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/terms/autocomplete', (req, res) => {
  try {
    const results = termDb.autocomplete(req.query);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/terms/:id', (req, res) => {
  try {
    const term = termDb.getById(req.params.id);
    if (!term) {
      return res.status(404).json({ error: 'Term not found' });
    }
    res.json(term);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/terms', (req, res) => {
  try {
    const term = termDb.create(req.body);
    res.status(201).json(term);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/terms/:id', (req, res) => {
  try {
    const term = termDb.update(req.params.id, req.body);
    if (!term) {
      return res.status(404).json({ error: 'Term not found' });
    }
    res.json(term);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/terms/:id', (req, res) => {
  try {
    const success = termDb.delete(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Term not found' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ APPENDIXES API ============
app.get('/api/appendixes', (req, res) => {
  try {
    const appendixes = appendixDb.getAll();
    res.json(appendixes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/appendixes/:id/browse', (req, res) => {
  try {
    const { language = 'ENGLISH' } = req.query;
    const counts = browseDb.getLetterCounts(language, req.params.id);
    res.json(counts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/appendixes/:id', (req, res) => {
  try {
    const appendix = appendixDb.getById(req.params.id, req.query);
    if (!appendix) {
      return res.status(404).json({ error: 'Appendix not found' });
    }
    res.json(appendix);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/appendixes', (req, res) => {
  try {
    const appendix = appendixDb.create(req.body);
    res.status(201).json(appendix);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/appendixes/:id', (req, res) => {
  try {
    const appendix = appendixDb.update(req.params.id, req.body);
    if (!appendix) {
      return res.status(404).json({ error: 'Appendix not found' });
    }
    res.json(appendix);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/appendixes/:id', (req, res) => {
  try {
    const success = appendixDb.delete(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Appendix not found' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ ATTACHMENTS API ============
app.get('/api/attachments', (req, res) => {
  try {
    const attachments = attachmentDb.getAll(req.query.termId);
    res.json(attachments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/attachments', (req, res) => {
  try {
    const attachment = attachmentDb.create(req.body);
    res.status(201).json(attachment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/attachments/:id', (req, res) => {
  try {
    const success = attachmentDb.delete(req.params.id);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ RELATIONSHIPS API ============
app.get('/api/relationships/seealso', (req, res) => {
  try {
    const results = relationDb.getSeeAlso(req.query.termId);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/relationships/seealso', (req, res) => {
  try {
    relationDb.addSeeAlso(req.body.termId, req.body.seeAlsoId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/relationships/seealso', (req, res) => {
  try {
    relationDb.removeSeeAlso(req.body.termId, req.body.seeAlsoId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/relationships/compareto', (req, res) => {
  try {
    const results = relationDb.getCompareTo(req.query.termId);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/relationships/compareto', (req, res) => {
  try {
    relationDb.addCompareTo(req.body.termId, req.body.compareToId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/relationships/compareto', (req, res) => {
  try {
    relationDb.removeCompareTo(req.body.termId, req.body.compareToId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/relationships/supertopicof', (req, res) => {
  try {
    const termId = req.query.termId;
    if (req.query.asSuper) {
      res.json(relationDb.getSuperTopics(termId));
    } else {
      res.json(relationDb.getSubTopics(termId));
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ EXPORT API ============
app.get('/api/export/json', (req, res) => {
  try {
    const data = getFullExport();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ IMPORT API ============
app.post('/api/import/json', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const jsonData = await fs.readJson(req.file.path);
    const count = importData(jsonData);

    // Clean up uploaded file
    await fs.remove(req.file.path);

    res.json({ success: true, importedCount: count });
  } catch (err) {
    if (req.file) await fs.remove(req.file.path).catch(() => { });
    res.status(500).json({ error: err.message });
  }
});

// Stats API (needed for dashboard)
app.get('/api/import/stats', (req, res) => {
  try {
    const stats = getStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: 'sqlite', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log('');
  console.log('🚀 Server running at http://localhost:' + PORT);
  console.log('   API endpoint: http://localhost:' + PORT + '/api');
  console.log('');
});
