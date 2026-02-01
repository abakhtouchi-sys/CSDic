const { getStats, db } = require('./database/db');

console.log('--- Testing getStats() from db.js ---');
try {
    const stats = getStats();
    console.log('Stats from module:', stats);

    const directCount = db.prepare('SELECT COUNT(*) as count FROM term WHERE deleted = 0').get().count;
    console.log('Direct count from db object:', directCount);

} catch (err) {
    console.error(err);
}
