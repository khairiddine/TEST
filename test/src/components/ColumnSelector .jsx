import { useState } from 'react';
import { Eye, ChevronDown, ChevronUp, Check } from 'lucide-react';

const ColumnSelector = ({ headers, visibleColumns, onColumnToggle }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative mb-4">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 flex items-center gap-2"
            >
                <Eye className="w-4 h-4" />
                Colonnes visibles ({visibleColumns.length})
            </button>

            {isOpen && (
                <div className="absolute top-12 left-0 bg-white border rounded-lg shadow-lg z-10 p-4 min-w-48">
                    {headers.map(header => (
                        <label key={header} className="flex items-center gap-2 mb-2">
                            <input
                                type="checkbox"
                                checked={visibleColumns.includes(header)}
                                onChange={() => onColumnToggle(header)}
                            />
                            <span className="text-sm">{header}</span>
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
};
export default ColumnSelector;