import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
const DataTable = ({ headers, data, visibleColumns, currentPage, itemsPerPage, sortConfig, onSort, onPageChange, onRowSelect, selectedRows }) => {
    const totalPages = Math.ceil(data.length / itemsPerPage);
    const startIndex = currentPage * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = data.slice(startIndex, endIndex);

    const getSortIcon = (column) => {
        if (sortConfig.key === column) {
            return sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />;
        }
        return null;
    };

    return (
        <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-2 text-left">
                                <input
                                    type="checkbox"
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            onRowSelect(currentData.map((_, index) => startIndex + index));
                                        } else {
                                            onRowSelect([]);
                                        }
                                    }}
                                />
                            </th>
                            {visibleColumns.map(header => (
                                <th
                                    key={header}
                                    className="px-4 py-2 text-left cursor-pointer hover:bg-gray-100"
                                    onClick={() => onSort(header)}
                                >
                                    <div className="flex items-center gap-1">
                                        {header}
                                        {getSortIcon(header)}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {currentData.map((row, index) => {
                            const rowIndex = startIndex + index;
                            return (
                                <tr key={rowIndex} className={selectedRows.includes(rowIndex) ? 'bg-blue-50' : 'hover:bg-gray-50'}>
                                    <td className="px-4 py-2">
                                        <input
                                            type="checkbox"
                                            checked={selectedRows.includes(rowIndex)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    onRowSelect([...selectedRows, rowIndex]);
                                                } else {
                                                    onRowSelect(selectedRows.filter(i => i !== rowIndex));
                                                }
                                            }}
                                        />
                                    </td>
                                    {visibleColumns.map(header => {
                                        const colIndex = headers.indexOf(header);
                                        return (
                                            <td key={header} className="px-4 py-2 border-t">
                                                {row[colIndex]}
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                    Affichage de {startIndex + 1} à {Math.min(endIndex, data.length)} sur {data.length} lignes
                </div>
                <div className="flex gap-3 items-center">
                    <button
                        onClick={() => onPageChange(currentPage - 1)}
                        disabled={currentPage === 0}
                        className="px-8 py-4 bg-blue-500 border-2 border-blue-600 rounded-xl text-lg font-bold text-white hover:bg-blue-600 hover:border-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                        ← Précédent
                    </button>
                    <span className="px-6 py-3 text-lg font-bold text-blue-700 bg-blue-50 rounded-xl border-2 border-blue-200">
                        Page {currentPage + 1} sur {totalPages}
                    </span>
                    <button
                        onClick={() => onPageChange(currentPage + 1)}
                        disabled={currentPage >= totalPages - 1}
                        className="px-8 py-4 bg-blue-500 border-2 border-blue-600 rounded-xl text-lg font-bold text-white hover:bg-blue-600 hover:border-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                        Suivant →
                    </button>
                </div>
            </div>
        </div>
    );
};
export default DataTable;
