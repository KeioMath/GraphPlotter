import { Copy, Download, X } from 'lucide-react';
import React, { useMemo } from 'react';
import { type Circle, type GraphFunction, type Line, type Point } from '../types/graph';
import { generateTikZCode } from '../utils/tikzExport';

interface ExportPanelProps {
    points: Point[];
    lines: Line[];
    functions: GraphFunction[];
    circles: Circle[];
    zoom: number;
    center: { x: number; y: number };
    showGrid: boolean;
    showAxes: boolean;
    visibleRange: { 
        xMin: number;
        xMax: number;
        yMin: number;
        yMax: number;
    };
    onClose: () => void;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({
    points,
    lines,
    functions,
    circles,
    zoom,
    center,
    visibleRange,
    showGrid,
    showAxes,
    onClose
}) => {
    const tikzCode = useMemo(() => {
        return generateTikZCode(points, lines, functions, circles,  { zoom, center, visibleRange, showGrid, showAxes });
    }, [points, lines, functions, circles, zoom, center, visibleRange, showGrid, showAxes]);

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(tikzCode);
            // You could add a toast notification here
        } catch (err) {
            console.error('Failed to copy to clipboard:', err);
        }
    };

    const downloadAsFile = () => {
        const blob = new Blob([tikzCode], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'graph.tikz';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="min-w-[300px] bg-white border-l border-gray-200 flex flex-col h-full">
            {/* Header */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">TikZ Export</h3>
                    <p className="text-sm text-gray-600">LaTeX/TikZ code for your graph</p>
                </div>
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Actions */}
            <div className="p-4 border-b border-gray-200">
                <div className="flex space-x-2">
                    <button
                        onClick={copyToClipboard}
                        className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1 text-sm"
                    >
                        <Copy className="w-4 h-4" />
                        <span>Copy</span>
                    </button>
                    <button
                        onClick={downloadAsFile}
                        className="flex-1 bg-gray-600 text-white px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center space-x-1 text-sm"
                    >
                        <Download className="w-4 h-4" />
                        <span>Download</span>
                    </button>
                </div>
            </div>

            {/* Code Preview */}
            <div className="flex-1 p-4 overflow-hidden">
                <div className="h-full">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Generated TikZ Code
                    </label>
                    <textarea
                        value={tikzCode}
                        readOnly
                        className="w-full h-full p-3 text-xs font-mono border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                    />
                </div>
            </div>

            {/* Usage Instructions */}
            <div className="p-4 border-t border-gray-200 bg-gray-50">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Usage in LaTeX</h4>
                <div className="text-xs text-gray-600 space-y-1">
                    <p>Add to your LaTeX document preamble:</p>
                    <code className="block bg-white p-2 rounded border text-xs">
                        \usepackage{"{tikz}"}
                        <br />
                        \usepackage{"{pgfplots}"}
                    </code>
                    <p className="mt-2">Then include the generated code in your document body.</p>
                </div>
            </div>
        </div>
    );
};