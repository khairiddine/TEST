import React, { useState, useMemo } from 'react';
import FileUpload from './FileUpload';
import DataTable from './Table';
import FilterControls from './Filter';
import ColumnSelector from './ColumnSelector ';
import ChartBuilder from './Graphique';





const CSVDashboard = () => {
    const [headers, setHeaders] = useState([]);
    const [originalData, setOriginalData] = useState([]);
    const [visibleColumns, setVisibleColumns] = useState([]);
    const [filters, setFilters] = useState({});
    const [sortConfig, setSortConfig] = useState({ key: '', direction: 'asc' });
    const [currentPage, setCurrentPage] = useState(0);
    const [selectedRows, setSelectedRows] = useState([]);
    const itemsPerPage = 100;

    
    const processedData = useMemo(() => {
        let filtered = [...originalData];

       
        Object.entries(filters).forEach(([column, filter]) => {
            const colIndex = headers.indexOf(column);
            if (colIndex === -1) return;

            filtered = filtered.filter(row => {
                const cellValue = row[colIndex];
                const filterValue = filter.value.toLowerCase();
                const cellString = String(cellValue).toLowerCase();
                const cellNumber = parseFloat(cellValue);

                switch (filter.type) {
                    case 'exact':
                        return cellString === filterValue;
                    case 'contains':
                        return cellString.includes(filterValue);
                    case 'greater':
                        return !isNaN(cellNumber) && cellNumber > parseFloat(filter.value);
                    case 'less':
                        return !isNaN(cellNumber) && cellNumber < parseFloat(filter.value);
                    default:
                        return true;
                }
            });
        });

        // Appliquer le tri
        if (sortConfig.key) {
            const colIndex = headers.indexOf(sortConfig.key);
            filtered.sort((a, b) => {
                const aVal = a[colIndex];
                const bVal = b[colIndex];

                // Essayer de comparer comme nombres
                const aNum = parseFloat(aVal);
                const bNum = parseFloat(bVal);

                let comparison = 0;
                if (!isNaN(aNum) && !isNaN(bNum)) {
                    comparison = aNum - bNum;
                } else {
                    comparison = String(aVal).localeCompare(String(bVal));
                }

                return sortConfig.direction === 'asc' ? comparison : -comparison;
            });
        }

        return filtered;
    }, [originalData, headers, filters, sortConfig]);

    const handleDataLoad = (newHeaders, newData) => {
        setHeaders(newHeaders);
        setOriginalData(newData);
        setVisibleColumns(newHeaders.slice(0, 8)); // Afficher les 8 premières colonnes par défaut
        setCurrentPage(0);
        setSelectedRows([]);
        setFilters({});
    };

    const handleSort = (column) => {
        setSortConfig(prev => ({
            key: column,
            direction: prev.key === column && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const handleFilterChange = (column, filter) => {
        if (filter === null) {
            const newFilters = { ...filters };
            delete newFilters[column];
            setFilters(newFilters);
        } else {
            setFilters(prev => ({ ...prev, [column]: filter }));
        }
        setCurrentPage(0);
    };

    const handleColumnToggle = (column) => {
        setVisibleColumns(prev =>
            prev.includes(column)
                ? prev.filter(col => col !== column)
                : [...prev, column]
        );
    };

    const resetFilters = () => {
        setFilters({});
        setCurrentPage(0);
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard CSV Analytics</h1>

                {headers.length === 0 ? (
                    <FileUpload onDataLoad={handleDataLoad} />
                ) : (
                    <div className="space-y-6">
                        {/* Contrôles */}
                        <div className="flex flex-wrap gap-4">
                            <ColumnSelector
                                headers={headers}
                                visibleColumns={visibleColumns}
                                onColumnToggle={handleColumnToggle}
                            />
                            <button
                                onClick={() => {
                                    setHeaders([]);
                                    setOriginalData([]);
                                    setVisibleColumns([]);
                                    setSelectedRows([]);
                                    setFilters({});
                                }}
                                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                            >
                                Nouveau fichier
                            </button>
                        </div>

                        {/* Filtres */}
                        <FilterControls
                            headers={headers}
                            filters={filters}
                            onFilterChange={handleFilterChange}
                            onResetFilters={resetFilters}
                        />

                        {/* Tableau */}
                        <DataTable
                            headers={headers}
                            data={processedData}
                            visibleColumns={visibleColumns}
                            currentPage={currentPage}
                            itemsPerPage={itemsPerPage}
                            sortConfig={sortConfig}
                            onSort={handleSort}
                            onPageChange={setCurrentPage}
                            onRowSelect={setSelectedRows}
                            selectedRows={selectedRows}
                        />

                        {/* Graphique */}
                        <ChartBuilder
                            headers={headers}
                            data={processedData}
                            selectedRows={selectedRows}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default CSVDashboard;