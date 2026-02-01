import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

interface ExportItem {
    type: string;
    name?: string;
    data?: any[];
}

export const excelExport = async (data: ExportItem[], fileName: string) => {
    const workbook = XLSX.utils.book_new();

    // Filter for table types only
    const tables = data.filter(item => item.type === 'table' && item.name && item.data);

    for (const table of tables) {
        const worksheet = XLSX.utils.json_to_sheet(table.data!);
        XLSX.utils.book_append_sheet(workbook, worksheet, table.name!);
    }

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, fileName);
};

export default excelExport;
