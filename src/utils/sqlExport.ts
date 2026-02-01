import { saveAs } from 'file-saver';

interface ExportItem {
    type: string;
    name?: string;
    data?: any[];
}

/**
 * Escapes strings for SQL insert statements (MySQL style)
 */
function escapeSql(value: any): string {
    if (value === null || value === undefined) return 'NULL';
    if (typeof value === 'number') return value.toString();
    if (typeof value === 'boolean') return value ? '1' : '0';

    const str = value.toString();
    // MySQL string escaping
    // We need to escape: \ (backslash), ' (single quote), " (double quote),
    // \n (newline), \r (carriage return), \0 (null), \x1a (Ctrl+Z)
    // dictionary.sql uses single quotes for strings and backslash escapes
    let escaped = str
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '\\"')
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '\\r')
        .replace(/\x00/g, '\\0')
        .replace(/\x1a/g, '\\Z');

    return `'${escaped}'`;
}

export const sqlExport = async (data: ExportItem[], fileName: string) => {
    let sql = '';

    // Header exactly matching public/dictionary.sql
    sql += 'SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";\n';
    sql += 'SET AUTOCOMMIT = 0;\n';
    sql += 'START TRANSACTION;\n';
    sql += 'SET time_zone = "+00:00";\n\n\n';

    sql += '/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;\n';
    sql += '/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;\n';
    sql += '/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;\n';
    sql += '/*!40101 SET NAMES utf8mb4 */;\n\n';

    sql += '--\n-- Base de données :  `dic_db`\n--\n\n';

    // Filter for table types only
    const tables = data.filter(item => item.type === 'table' && item.name && item.data);

    for (const table of tables) {
        if (!table.data || table.data.length === 0) continue;

        sql += `--\n-- Déchargement des données de la table \`${table.name}\`\n--\n\n`;

        const columns = Object.keys(table.data[0]);
        const columnList = columns.map(col => `\`${col}\``).join(', ');

        sql += `INSERT INTO \`${table.name}\` (${columnList}) VALUES\n`;

        const valuesList = table.data.map((row, index) => {
            const values = columns.map(col => escapeSql(row[col])).join(', ');
            return `(${values})${index === table.data!.length - 1 ? ';' : ','}`;
        }).join('\n');

        sql += valuesList + '\n\n';
    }

    // Footer exactly matching public/dictionary.sql
    sql += 'COMMIT;\n\n';
    sql += '/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;\n';
    sql += '/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;\n';
    sql += '/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;\n';

    const blob = new Blob([sql], { type: 'text/sql;charset=utf-8' });
    saveAs(blob, fileName);
};

export default sqlExport;
