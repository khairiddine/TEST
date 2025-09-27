
import React, { useState, useMemo } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const ChartBuilder = ({ headers, data, selectedRows }) => {
    const [xAxis, setXAxis] = useState('');
    const [yAxis, setYAxis] = useState('');
    const [aggregation, setAggregation] = useState('sum');
    const [chartType, setChartType] = useState('bar');
    const [naturalLanguageQuery, setNaturalLanguageQuery] = useState('');
    const [isProcessingQuery, setIsProcessingQuery] = useState(false);
    const [useNaturalLanguage, setUseNaturalLanguage] = useState(false);

    
    const processNaturalLanguageQuery = async () => {
        if (!naturalLanguageQuery.trim()) return;
        
        setIsProcessingQuery(true);
        try {
            const requestBody = {
                content: naturalLanguageQuery  
               
            };
            
            console.log('Sending to API:', requestBody);
            
            const response = await fetch('http://192.168.162.201:8000/generate_chart', {
                method: 'POST',
                mode: 'cors',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });
            console.log('API Response Status:', response.status);
            console.log(response);
            if (response.ok) {
                const result = await response.json();
                console.log('API Success Response:', result);
                
                
                setChartType(result.chartType || 'bar');
                setAggregation(result.aggregation || 'sum');
                
               
                const xLabel = result.xLabel?.toLowerCase();
                const yLabel = result.yLabel?.toLowerCase();
                
              
                const findColumn = (label) => {
                    if (!label) return '';
                    
                    const labelLower = label.toLowerCase();
                    
                    
                    let match = headers.find(header => 
                        header.toLowerCase() === labelLower
                    );
                    
                    if (match) return match;
                    
                    // 2. Recherche par inclusion
                    match = headers.find(header => 
                        header.toLowerCase().includes(labelLower) || 
                        labelLower.includes(header.toLowerCase())
                    );
                    
                    if (match) return match;
                    
                  
                    const keywordMap = {
                        'selected': 'customerid', 
                        'customer': 'customerid',
                        'id': 'customerid',
                        'time': 'tenure',
                        'day': 'day',
                        'date': 'date'
                    };
                    
                    for (const [keyword, suggestion] of Object.entries(keywordMap)) {
                        if (labelLower.includes(keyword)) {
                            match = headers.find(header => 
                                header.toLowerCase().includes(suggestion)
                            );
                            if (match) return match;
                        }
                    }
                   
                    console.warn(`Could not find column for "${label}". Available columns:`, headers);
                    return '';
                };
                
                const suggestedXAxis = findColumn(xLabel) || '';
                const suggestedYAxis = findColumn(yLabel) || '';
                
                console.log('Column mapping:', {
                    xLabel,
                    yLabel,
                    suggestedXAxis,
                    suggestedYAxis,
                    availableHeaders: headers
                });
                
                setXAxis(suggestedXAxis);
                setYAxis(suggestedYAxis);
            } else {
                
                const errorText = await response.text();
                console.error('API Error Response:', errorText);
                console.error('Response status:', response.status);
                try {
                    const errorJson = JSON.parse(errorText);
                    console.error('Parsed error:', errorJson);
                    alert(`Erreur API (${response.status}): ${errorJson.detail || errorText}`);
                } catch {
                    alert(`Erreur API (${response.status}): ${errorText}`);
                }
            }
        } catch (error) {
            console.error('Erreur lors de l\'appel à l\'API:', error);
            alert('Erreur lors du traitement de votre demande. Vérifiez que l\'API est accessible.');
        } finally {
            setIsProcessingQuery(false);
        }
    };

    const chartData = useMemo(() => {
        console.log('ChartBuilder - Processing data:', { xAxis, yAxis, dataLength: data.length, headers });
        
        if (!xAxis || !yAxis || !data.length) {
            console.log('ChartBuilder - Missing required data');
            return [];
        }

        const xIndex = headers.indexOf(xAxis);
        const yIndex = headers.indexOf(yAxis);

        if (xIndex === -1 || yIndex === -1) {
            console.log('ChartBuilder - Invalid column indices:', { xIndex, yIndex });
            return [];
        }

        
        const filteredData = selectedRows.length > 0
            ? selectedRows.map(index => data[index]).filter(Boolean)
            : data;

        console.log('ChartBuilder - Filtered data length:', filteredData.length);

       
        const groups = {};
        filteredData.forEach((row, index) => {
            if (!row || !Array.isArray(row)) {
                console.log('ChartBuilder - Invalid row at index:', index, row);
                return;
            }
            
            const xValue = String(row[xIndex] || '').trim();
            const yValue = parseFloat(row[yIndex]) || 0;

            if (!groups[xValue]) {
                groups[xValue] = [];
            }
            groups[xValue].push(yValue);
        });

        console.log('ChartBuilder - Groups:', groups);

        // Appliquer l'agrégation
        const result = Object.entries(groups).map(([xValue, yValues]) => {
            let aggregatedValue;

            switch (aggregation) {
                case 'sum':
                    aggregatedValue = yValues.reduce((a, b) => a + b, 0);
                    break;
                case 'average':
                    aggregatedValue = yValues.reduce((a, b) => a + b, 0) / yValues.length;
                    break;
                case 'count':
                    aggregatedValue = yValues.length;
                    break;
                case 'max':
                    aggregatedValue = Math.max(...yValues);
                    break;
                case 'min':
                    aggregatedValue = Math.min(...yValues);
                    break;
                default:
                    aggregatedValue = yValues.reduce((a, b) => a + b, 0);
            }

            return {
                name: xValue,
                value: Math.round(aggregatedValue * 100) / 100
            };
        }).filter(item => item.name !== '' && !isNaN(item.value));

        console.log('ChartBuilder - Final chart data:', result);
        return result;
    }, [headers, data, xAxis, yAxis, aggregation, selectedRows]);

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Graphique dynamique</h3>

            {/* Toggle entre sélection manuelle et langage naturel */}
            <div className="mb-6">
                <div className="flex items-center gap-4">
                    <label className="flex items-center">
                        <input
                            type="radio"
                            name="chartMode"
                            checked={!useNaturalLanguage}
                            onChange={() => setUseNaturalLanguage(false)}
                            className="mr-2"
                        />
                        Sélection manuelle
                    </label>
                    <label className="flex items-center">
                        <input
                            type="radio"
                            name="chartMode"
                            checked={useNaturalLanguage}
                            onChange={() => setUseNaturalLanguage(true)}
                            className="mr-2"
                        />
                        Langage naturel
                    </label>
                </div>
            </div>

            {/* Interface pour langage naturel améliorée */}
            {useNaturalLanguage ? (
                <div className="mb-20 p-20 rounded-3xl border-6 border-indigo-400 shadow-3xl bg-white/70 backdrop-blur-3xl w-full max-w-none">
                    {/* Titre */}
                    <label className="block text-5xl font-extrabold mb-12 text-center bg-gradient-to-r from-indigo-700 via-purple-600 to-pink-600 bg-clip-text text-transparent drop-shadow-lg">
                        🤖 Décrivez votre graphique en anglais 📊
                    </label>

                    {/* Zone de saisie ULTRA LARGE */}
                    <div className="flex flex-col gap-12 w-full">
                        <textarea
                            value={naturalLanguageQuery}
                            onChange={(e) => setNaturalLanguageQuery(e.target.value)}
                            placeholder={`Tapez ici votre demande en anglais...\n\nExemple:\n• Create a bar chart of sales by region\n `}
                            className="w-full border-4 border-indigo-400 rounded-2xl px-8 py-6 text-xl font-medium text-gray-800 focus:border-indigo-600 focus:ring-8 focus:ring-indigo-300 focus:outline-none transition-all duration-500 shadow-lg hover:shadow-xl bg-white resize-none min-h-[200px] leading-relaxed tracking-wide"
                            onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && processNaturalLanguageQuery()}
                            rows={5}
                            style={{ 
                                width: '90vw', 
                                maxWidth: 'calc(100vw - 40px)', 
                                minWidth: '100%',
                                fontSize: '3rem',
                                lineHeight: '1.0'
                            }}
                        />

                        {/* Bouton TRÈS GRAND avec dimensions forcées */}
                        <div className="flex justify-center">
                            <button
                                onClick={processNaturalLanguageQuery}
                                disabled={isProcessingQuery || !naturalLanguageQuery.trim()}
                                className="bg-gradient-to-r from-blue-500 to-indigo-600 
               text-white font-extrabold rounded-2xl shadow-lg 
               hover:from-blue-600 hover:to-indigo-700 
               disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed
               transition-all duration-300"
                                style={{
                                    width: '300px',
                                    height: '80px',
                                    fontSize: '20px',
                                    minWidth: '200px',
                                    minHeight: '80px'
                                }}
                            >
                                {isProcessingQuery ? "⏳ Génération..." : "🚀 Générer mon graphique 🎯"}
                            </button>
                        </div>

                    </div>

                  
                    {xAxis && yAxis && (
                        <div className="mt-10 p-6 bg-green-50/80 border-l-8 border-green-500 rounded-xl shadow-md">
                            <div className="flex items-start">
                               
                                <div className="ml-4">
                                    <p className="text-lg font-bold text-green-800">
                                        Configuration suggérée : <span className="underline">{chartType}</span> chart
                                    </p>
                                    <p className="text-base text-green-700 mt-2">
                                        X-Axis: <span className="font-semibold">{xAxis}</span> • Y-Axis:{" "}
                                        <span className="font-semibold">{yAxis}</span> • Agrégation:{" "}
                                        <span className="font-semibold">{aggregation}</span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                
                <div className="flex flex-wrap gap-4 mb-6">
                <div>
                    <label className="block text-sm font-medium mb-1">Axe X</label>
                    <select
                        value={xAxis}
                        onChange={(e) => setXAxis(e.target.value)}
                        className="border rounded px-3 py-1"
                    >
                        <option value="">Sélectionner une colonne</option>
                        {headers.map(header => (
                            <option key={header} value={header}>{header}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Axe Y</label>
                    <select
                        value={yAxis}
                        onChange={(e) => setYAxis(e.target.value)}
                        className="border rounded px-3 py-1"
                    >
                        <option value="">Sélectionner une colonne</option>
                        {headers.map(header => (
                            <option key={header} value={header}>{header}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Agrégation</label>
                    <select
                        value={aggregation}
                        onChange={(e) => setAggregation(e.target.value)}
                        className="border rounded px-3 py-1"
                    >
                        <option value="sum">Somme</option>
                        <option value="average">Moyenne</option>
                        <option value="count">Nombre</option>
                        <option value="max">Maximum</option>
                        <option value="min">Minimum</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Type de graphique</label>
                    <select
                        value={chartType}
                        onChange={(e) => setChartType(e.target.value)}
                        className="border rounded px-3 py-1"
                    >
                        <option value="bar">Barres</option>
                        <option value="line">Lignes</option>
                    </select>
                </div>
            </div>
            )}

            {selectedRows.length > 0 && (
                <div className="mb-4 text-sm text-blue-600">
                    Graphique basé sur {selectedRows.length} ligne(s) sélectionnée(s)
                </div>
            )}

            {chartData.length > 0 ? (
                <div>
                    {/* Show data summary */}
                    <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#020407ff', borderRadius: '8px' }}>
                        <strong>Données du graphique:</strong>
                        <ul style={{ margin: '10px 0', paddingLeft: '20px' }}>
                            {chartData.map((item, index) => (
                                <li key={index}>
                                    {item.name}: {item.value.toLocaleString()}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Recharts Chart dynamique */}
                    <div style={{ width: '100%', height: '400px', marginTop: '20px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            {chartType === 'line' ? (
                                <LineChart 
                                    data={chartData}
                                    margin={{
                                        top: 20,
                                        right: 30,
                                        left: 20,
                                        bottom: 5,
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis 
                                        dataKey="name" 
                                        tick={{ fontSize: 12 }}
                                        height={60}
                                    />
                                    <YAxis 
                                        tick={{ fontSize: 12 }}
                                        width={80}
                                    />
                                    <Tooltip 
                                        formatter={(value) => [value.toLocaleString(), 'Valeur']}
                                        labelFormatter={(label) => `Catégorie: ${label}`}
                                    />
                                    <Line 
                                        type="monotone"
                                        dataKey="value" 
                                        stroke="#3b82f6" 
                                        strokeWidth={2}
                                        dot={{ fill: '#3b82f6', r: 4 }}
                                    />
                                </LineChart>
                            ) : (
                                <BarChart 
                                    data={chartData}
                                    margin={{
                                        top: 20,
                                        right: 30,
                                        left: 20,
                                        bottom: 5,
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis 
                                        dataKey="name" 
                                        tick={{ fontSize: 12 }}
                                        height={60}
                                    />
                                    <YAxis 
                                        tick={{ fontSize: 12 }}
                                        width={80}
                                    />
                                    <Tooltip 
                                        formatter={(value) => [value.toLocaleString(), 'Valeur']}
                                        labelFormatter={(label) => `Catégorie: ${label}`}
                                    />
                                    <Bar 
                                        dataKey="value" 
                                        fill="#3b82f6" 
                                        radius={[2, 2, 0, 0]}
                                    />
                                </BarChart>
                            )}
                        </ResponsiveContainer>
                    </div>
                </div>
            ) : (
                <div style={{ 
                    height: '250px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    border: '2px dashed #d1d5db', 
                    borderRadius: '8px',
                    color: '#6b7280',
                    textAlign: 'center'
                }}>
                    <div>
                        <div style={{ fontSize: '24px', marginBottom: '8px' }}>📊</div>
                        <div>
                            {!xAxis || !yAxis 
                                ? useNaturalLanguage 
                                    ? "Décrivez le graphique que vous voulez générer ci-dessus"
                                    : "Sélectionnez un axe X et Y pour afficher le graphique"
                                : "Aucune donnée à afficher avec les paramètres actuels"
                            }
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
export default ChartBuilder;