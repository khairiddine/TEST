import React, { useState, useEffect, useMemo } from 'react';
import Papa from 'papaparse';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Upload, Download, Eye, EyeOff, ChevronUp, ChevronDown, Filter, RotateCcw } from 'lucide-react';


const FileUpload = ({ onDataLoad }) => {
    const [dragOver, setDragOver] = useState(false);

    const handleFile = (file) => {
        if (file && file.type === 'text/csv') {
            Papa.parse(file, {
                complete: (result) => {
                    const headers = result.data[0];
                    const rows = result.data.slice(1).filter(row => row.some(cell => cell !== ''));
                    onDataLoad(headers, rows);
                },
                header: false,
                skipEmptyLines: true
            });
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        handleFile(file);
    };

    const handleFileInput = (e) => {
        const file = e.target.files[0];
        handleFile(file);
    };

   
    const generateSampleData = () => {
        const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Beauty', 'Automotive'];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const regions = ['North', 'South', 'East', 'West', 'Central'];

        const headers = ['ID', 'Product', 'Category', 'Price', 'Quantity', 'Month', 'Region', 'Revenue'];
        const rows = [];

        for (let i = 1; i <= 2000; i++) {
            const category = categories[Math.floor(Math.random() * categories.length)];
            const price = Math.floor(Math.random() * 500) + 10;
            const quantity = Math.floor(Math.random() * 100) + 1;
            const revenue = price * quantity;

            rows.push([
                i,
                `Product ${i}`,
                category,
                price,
                quantity,
                months[Math.floor(Math.random() * months.length)],
                regions[Math.floor(Math.random() * regions.length)],
                revenue
            ]);
        }

        onDataLoad(headers, rows);
    };

    return (
        <div className="mb-8">
            <div
                className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 ${
                    dragOver 
                        ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg scale-105' 
                        : 'border-gray-300 hover:border-gray-400 hover:shadow-md'
                }`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
            >
                <div className="mb-6">
                    <Upload className="mx-auto h-16 w-16 text-gray-400 mb-4 transition-transform duration-300 hover:scale-110" />
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                        Importez vos données CSV
                    </h3>
                    <p className="text-gray-600 mb-6 text-lg">
                        Glissez-déposez votre fichier CSV ici ou cliquez pour sélectionner
                    </p>
                </div>
                
                <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileInput}
                    className="hidden"
                    id="file-upload"
                />
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <label
                        htmlFor="file-upload"
                        className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-lg font-semibold rounded-lg cursor-pointer hover:from-blue-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                        <Upload className="w-5 h-5 mr-3" />
                        Choisir un fichier
                    </label>
                    
                    <div className="flex items-center">
                        <div className="h-px bg-gray-300 w-8 hidden sm:block"></div>
                        <span className="px-3 text-gray-500 text-sm font-medium">OU</span>
                        <div className="h-px bg-gray-300 w-8 hidden sm:block"></div>
                    </div>
                    
                    <button
                        onClick={generateSampleData}
                        className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white text-lg font-semibold rounded-lg hover:from-green-600 hover:to-green-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                        <Eye className="w-5 h-5 mr-3" />
                        Utiliser des données de test
                    </button>
                </div>
                
                <div className="mt-6 text-sm text-gray-500">
                    <p>Formats supportés: CSV • Taille max: 50MB</p>
                </div>
            </div>
        </div>
    );
};
export default FileUpload;