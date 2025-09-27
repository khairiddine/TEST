import { useState } from 'react';
import { Filter, RotateCcw } from 'lucide-react';
const FilterControls = ({ headers, filters, onFilterChange, onResetFilters }) => {
    const [selectedColumn, setSelectedColumn] = useState('');
    const [filterType, setFilterType] = useState('exact');
    const [filterValue, setFilterValue] = useState('');

    const addFilter = () => {
        if (selectedColumn && filterValue) {
            onFilterChange(selectedColumn, { type: filterType, value: filterValue });
            setFilterValue('');
        }
    };

    return (
        <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <div className="flex flex-wrap items-center gap-4 mb-4">
                <select
                    value={selectedColumn}
                    onChange={(e) => setSelectedColumn(e.target.value)}
                    className="border rounded px-3 py-1"
                >
                    <option value="">Choisir une colonne</option>
                    {headers.map(header => (
                        <option key={header} value={header}>{header}</option>
                    ))}
                </select>

                <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="border rounded px-3 py-1"
                >
                    <option value="exact">Valeur exacte</option>
                    <option value="greater">Plus grand que</option>
                    <option value="less">Plus petit que</option>
                    <option value="contains">Contient</option>
                </select>

                <input
                    type="text"
                    value={filterValue}
                    onChange={(e) => setFilterValue(e.target.value)}
                    placeholder="Valeur du filtre"
                    className="border rounded px-3 py-1"
                    onKeyPress={(e) => e.key === 'Enter' && addFilter()}
                />

                <button
                    onClick={addFilter}
                    className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                >
                    <Filter className="w-4 h-4" />
                </button>

                <button
                    onClick={onResetFilters}
                    className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600"
                >
                    <RotateCcw className="w-4 h-4" />
                </button>
            </div>

            {Object.keys(filters).length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {Object.entries(filters).map(([column, filter]) => (
                        <span
                            key={column}
                            className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm flex items-center gap-1"
                        >
                            {column}: {filter.type} "{filter.value}"
                            <button
                                onClick={() => onFilterChange(column, null)}
                                className="text-blue-600 hover:text-blue-800"
                            >
                                ×
                            </button>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
};
export default FilterControls;