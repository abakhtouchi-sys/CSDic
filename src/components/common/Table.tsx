import React from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';

export interface Column<T> {
    key: string;
    header: React.ReactNode;
    render?: (item: T) => React.ReactNode;
    sortable?: boolean;
    className?: string;
}

interface TableProps<T> {
    data: T[];
    columns: Column<T>[];
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
    onSort?: (key: string) => void;
    onRowClick?: (item: T) => void;
    className?: string;
    rowClassName?: string;
}

const Table = <T extends Record<string, any>>({
    data,
    columns,
    sortBy,
    sortOrder,
    onSort,
    onRowClick,
    className = '',
    rowClassName = '',
}: TableProps<T>) => {
    const getSortIcon = (column: Column<T>) => {
        if (!column.sortable) return null;
        if (sortBy !== column.key) return <ChevronsUpDown className="w-4 h-4 text-secondary-300" />;
        return sortOrder === 'ASC' ? (
            <ChevronUp className="w-4 h-4 text-primary-500" />
        ) : (
            <ChevronDown className="w-4 h-4 text-primary-500" />
        );
    };

    return (
        <div className={`overflow-x-auto rounded-xl border border-secondary-200 bg-white shadow-sm ${className}`}>
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-secondary-50 border-b border-secondary-200">
                        {columns.map((column) => (
                            <th
                                key={column.key}
                                onClick={() => column.sortable && onSort?.(column.key)}
                                className={`px-4 py-3 text-sm font-semibold text-secondary-700 whitespace-nowrap ${column.sortable ? 'cursor-pointer hover:bg-secondary-100 transition-colors' : ''
                                    } ${column.className || ''}`}
                            >
                                <div className="flex items-center gap-2">
                                    {column.header}
                                    {getSortIcon(column)}
                                </div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-secondary-100">
                    {data.map((item, index) => (
                        <tr
                            key={item.TERMID || index}
                            onClick={() => onRowClick?.(item)}
                            className={`hover:bg-primary-50/30 transition-colors cursor-pointer ${rowClassName}`}
                        >
                            {columns.map((column) => (
                                <td
                                    key={column.key}
                                    className={`px-4 py-4 text-sm text-secondary-600 ${column.className || ''}`}
                                >
                                    {column.render ? column.render(item) : item[column.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Table;
