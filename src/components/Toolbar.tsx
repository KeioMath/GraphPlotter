import { MapPin, Minus, Move, Trash2, TrendingUp } from 'lucide-react';
import React from 'react';
import { type Tool } from '../types/graph';

interface ToolbarProps {
    selectedTool: Tool;
    onToolChange: (tool: Tool) => void;
    onClear: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ selectedTool, onToolChange, onClear }) => {
    const tools = [
        { id: 'move' as Tool, icon: Move, label: 'Move/Pan', description: 'Pan the view' },
        { id: 'point' as Tool, icon: MapPin, label: 'Point', description: 'Add points' },
        { id: 'line' as Tool, icon: Minus, label: 'Line', description: 'Connect points with lines' },
        { id: 'function' as Tool, icon: TrendingUp, label: 'Function', description: 'Plot mathematical functions' },
    ];

    return (
        <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Tools</h3>
            <div className="grid grid-cols-2 gap-2">
                {tools.map((tool) => {
                    const Icon = tool.icon;
                    return (
                        <button
                            key={tool.id}
                            onClick={() => onToolChange(tool.id)}
                            className={`
                                flex flex-col items-center p-3 rounded-lg border-2 transition-all
                                ${selectedTool === tool.id
                                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                                    : 'border-gray-200 hover:border-gray-300 text-gray-600 hover:text-gray-700'
                                }
                            `}
                            title={tool.description}
                        >
                            <Icon className="w-5 h-5 mb-1" />
                            <span className="text-xs font-medium">{tool.label}</span>
                        </button>
                    );
                })}
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-200">
                <button
                    onClick={onClear}
                    className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                >
                    <Trash2 className="w-4 h-4" />
                    <span>Clear All</span>
                </button>
            </div>
        </div>
    );
};