import { Eye, EyeOff, Plus, X } from 'lucide-react';
import React, { useState } from 'react';
import { type GraphFunction } from '../types/graph';

interface FunctionInputProps {
    onAddFunction: (expression: string, color?: string) => void;
    functions: GraphFunction[];
    onRemoveFunction: (id: string) => void;
}

export const FunctionInput: React.FC<FunctionInputProps> = ({ 
    onAddFunction, 
    functions, 
    onRemoveFunction 
}) => {
    const [expression, setExpression] = useState('');
    const [selectedColor, setSelectedColor] = useState('#059669');

    const colors = [
        '#059669', // green
        '#dc2626', // red
        '#2563eb', // blue
        '#7c3aed', // purple
        '#ea580c', // orange
        '#0891b2', // cyan
    ];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (expression.trim()) {
            onAddFunction(expression.trim(), selectedColor);
            setExpression('');
        }
    };

    const commonFunctions = [
        'x^2',
        'sin(x)',
        'cos(x)',
        'tan(x)',
        'log(x)',
        'exp(x)',
        'sqrt(x)',
        '1/x'
    ];

    return (
        <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Functions</h3>
            
            <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                    <label className="block text-xs text-gray-600 mb-1">Expression</label>
                    <input
                        type="text"
                        value={expression}
                        onChange={(e) => setExpression(e.target.value)}
                        placeholder="e.g. x^2 + 2*x - 1"
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        Use: +, -, *, /, ^, sin, cos, tan, log, sqrt, exp, abs
                    </p>
                </div>

                <div>
                    <label className="block text-xs text-gray-600 mb-2">Color</label>
                    <div className="flex space-x-1">
                        {colors.map(color => (
                            <button
                                key={color}
                                type="button"
                                onClick={() => setSelectedColor(color)}
                                className={`w-6 h-6 rounded-full border-2 ${
                                    selectedColor === color ? 'border-gray-400' : 'border-gray-200'
                                }`}
                                style={{ backgroundColor: color }}
                            />
                        ))}
                    </div>
                </div>

                <button
                    type="submit"
                    className="w-full bg-blue-600 text-white px-3 py-2 text-sm rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1"
                >
                    <Plus className="w-4 h-4" />
                    <span>Add Function</span>
                </button>
            </form>

            {/* Quick Functions */}
            <div className="mt-4">
                <label className="block text-xs text-gray-600 mb-2">Quick Functions</label>
                <div className="grid grid-cols-4 gap-1">
                    {commonFunctions.map(func => (
                        <button
                            key={func}
                            onClick={() => setExpression(func)}
                            className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                        >
                            {func}
                        </button>
                    ))}
                </div>
            </div>

            {/* Function List */}
            {functions.length > 0 && (
                <div className="mt-4">
                    <label className="block text-xs text-gray-600 mb-2">Active Functions</label>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                        {functions.map(func => (
                            <div
                                key={func.id}
                                className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                            >
                                <div className="flex items-center space-x-2 flex-1 min-w-0">
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: func.color }}
                                    />
                                    <code className="text-xs font-mono truncate">{func.expr_str}</code>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <button className="text-gray-400 hover:text-gray-600">
                                        {func.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                                    </button>
                                    <button
                                        onClick={() => onRemoveFunction(func.id)}
                                        className="text-red-400 hover:text-red-600"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};