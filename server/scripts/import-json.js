const Database = require('better-sqlite3');
const fs = require('fs-extra');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'database', 'dictionary.sqlite');
const JSON_PATH = path.join(__dirname, '..', '..', 'public', 'dictionary.json');

async function importJson() {
    console.log('--- Importing data from dictionary.json ---');

    try {
        if (!await fs.pathExists(JSON_PATH)) {
            throw new Error(`JSON file not found at ${JSON_PATH}`);
        }

        const jsonData = await fs.readJson(JSON_PATH);
        const db = new Database(DB_PATH);
        db.pragma('journal_mode = WAL');

        // Clear existing data
        console.log('Clearing existing data...');
        db.exec('DELETE FROM attached; DELETE FROM compareto; DELETE FROM seealso; DELETE FROM supertopicof; DELETE FROM term; DELETE FROM appendix;');

        // Use a transaction for speed
        const insertAppendix = db.prepare('INSERT INTO appendix (APPENDIXID, ENGLISHAPPENDIX, FRENCHAPPENDIX, ARABICAPPENDIX, APPENDIXORDER) VALUES (?, ?, ?, ?, ?)');
        const insertTerm = db.prepare(`
      INSERT INTO term (
        TERMID, ENGLISH, FRENCH, ARABIC, ENGLISHSOCALLED, FRENCHSOCALLED, ARABICSOCALLED,
        ENGLISHDEFINITION, FRENCHDEFINITION, ARABICDEFINITION, SYNONYMOF,
        ENGLISHACRONYM, FRENCHACRONYM, ARABICACRONYM,
        ENGLISHDEFINITIONNBR, FRENCHDEFINITIONNBR, ARABICDEFINITIONNBR,
        APPENDIXID, ORIGIN, REFERENCE, DELETED, LASTUPDATE, PERSONID
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
        const insertCompare = db.prepare('INSERT INTO compareto (TERMID, COMPARETO) VALUES (?, ?)');
        const insertSeeAlso = db.prepare('INSERT INTO seealso (TERMID, SEEALSO) VALUES (?, ?)');
        const insertSuperTopic = db.prepare('INSERT INTO supertopicof (TERMID, SUPERTOPICOF) VALUES (?, ?)');
        const insertAttached = db.prepare(`
      INSERT INTO attached (
        ATTACHEDID, ENGLISHTITLE, FRENCHTITLE, ARABICTITLE,
        ENGLISHLINK, FRENCHLINK, ARABICLINK, WIDTH, TERMID, TIME, PERSONID
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

        const importTransaction = db.transaction((data) => {
            for (const entry of data) {
                if (entry.type === 'table') {
                    console.log(`Processing table: ${entry.name} (${entry.data.length} rows)`);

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
        });

        importTransaction(jsonData);

        console.log('Import successful!');
        db.close();
    } catch (err) {
        console.error('Import failed:', err);
        process.exit(1);
    }
}

importJson();
