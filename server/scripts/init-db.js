const Database = require('better-sqlite3');
const fs = require('fs-extra');
const path = require('path');

const DB_DIR = path.join(__dirname, '..', 'database');
const DB_PATH = path.join(DB_DIR, 'dictionary.sqlite');
const SCHEMA_PATH = path.join(DB_DIR, 'sqlite-schema.sql');

async function initDb() {
  console.log('--- Initializing SQLite Database ---');
  
  try {
    // Ensure database directory exists
    await fs.ensureDir(DB_DIR);
    
    // Check if schema file exists
    if (!await fs.pathExists(SCHEMA_PATH)) {
      throw new Error(`Schema file not found at ${SCHEMA_PATH}`);
    }
    
    const schema = await fs.readFile(SCHEMA_PATH, 'utf8');
    
    // Check if database already exists
    const dbExists = await fs.pathExists(DB_PATH);
    if (dbExists) {
      console.log('Database already exists. Backing up...');
      await fs.copy(DB_PATH, `${DB_PATH}.bak`);
    }
    
    const db = new Database(DB_PATH, { verbose: console.log });
    
    console.log('Applying schema...');
    db.exec(schema);
    
    console.log('Database initialized successfully at:', DB_PATH);
    db.close();
  } catch (err) {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  }
}

initDb();
