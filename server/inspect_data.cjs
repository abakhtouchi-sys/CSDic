const fs = require('fs');
const Database = require('better-sqlite3');
const path = require('path');

const jsonPath = path.join(__dirname, '../public/dictionary.json');
const dbPath = path.join(__dirname, 'database/dictionary.sqlite');

try {
    console.log(`Reading JSON from: ${jsonPath}`);
    const rawData = fs.readFileSync(jsonPath, 'utf8');
    const jsonData = JSON.parse(rawData);

    console.log('\n--- JSON Data Stats ---');
    let jsonTermCount = 0;
    let jsonAppendixCount = 0;
    let jsonRelationsCount = 0;

    for (const entry of jsonData) {
        if (entry.type === 'table') {
            console.log(`Table: ${entry.name}, Rows: ${entry.data.length}`);
            if (entry.name === 'term') jsonTermCount = entry.data.length;
            if (entry.name === 'appendix') jsonAppendixCount = entry.data.length;
            if (['seealso', 'compareto', 'supertopicof'].includes(entry.name)) jsonRelationsCount += entry.data.length;
        }
    }

    console.log(`\nExpecting ${jsonTermCount} terms.`);

    console.log('\n--- Database Stats ---');
    if (fs.existsSync(dbPath)) {
        const db = new Database(dbPath);
        const termCount = db.prepare('SELECT COUNT(*) as count FROM term').get().count;
        const deletedCount = db.prepare('SELECT COUNT(*) as count FROM term WHERE deleted = 1').get().count;
        const appendixCount = db.prepare('SELECT COUNT(*) as count FROM appendix').get().count;
        const seeAlsoCount = db.prepare('SELECT COUNT(*) as count FROM seealso').get().count;
        const compareToCount = db.prepare('SELECT COUNT(*) as count FROM compareto').get().count;
        const superTopicCount = db.prepare('SELECT COUNT(*) as count FROM supertopicof').get().count;
        const attachedCount = db.prepare('SELECT COUNT(*) as count FROM attached').get().count;

        console.log(`Total Terms in DB: ${termCount}`);
        console.log(`Deleted Terms: ${deletedCount}`);
        console.log(`Active Terms: ${termCount - deletedCount}`);
        console.log(`Total Appendixes in DB: ${appendixCount}`);
        console.log(`SeeAlso relations: ${seeAlsoCount}`);
        console.log(`CompareTo relations: ${compareToCount}`);
        console.log(`SuperTopic relations: ${superTopicCount}`);
        console.log(`Attachments: ${attachedCount}`);

        // Check for missing IDs
        if (jsonTermCount > termCount) {
            console.log('\nMismatch detected! Checking for missing IDs...');
        }

        db.close();
    } else {
        console.log('Database file not found at:', dbPath);
    }

} catch (err) {
    console.error('Error:', err.message);
}
