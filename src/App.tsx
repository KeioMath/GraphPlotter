import { Calculator, Eye, EyeOff, X } from 'lucide-react';
import { useCallback, useState } from 'react';
import { ExportPanel } from './components/ExportPanel';
import { FunctionInput } from './components/FunctionInput';
import { GraphCanvas } from './components/GraphCanvas';
import { Toolbar } from './components/Toolbar';
import { type Circle, type GraphFunction, type Line, type Point, type Tool } from './types/graph';
import { analyzeExpression } from './utils/mathUtils';

function App() {
    const [selectedTool, setSelectedTool] = useState<Tool>('move');
    const [points, setPoints] = useState<Point[]>([]);
    const [lines, setLines] = useState<Line[]>([]);
    const [functions, setFunctions] = useState<GraphFunction[]>([]);
    const [circles, setCircles] = useState<Circle[]>([]); // Circles not used yet, but can be added later
    const [zoom, setZoom] = useState(40);
    const [center, setCenter] = useState({ x: 0, y: 0 });
    const [showExport, setShowExport] = useState(false);
    const [showAxes, setShowAxes] = useState(true);
    const [showGrid, setShowGrid] = useState(true);

    const addPoint = useCallback((x: number, y: number, label?: string) => {
        const newPoint: Point = {
            id: Date.now().toString(),
            x,
            y,
            label: label || `P${points.length + 1}`,
            color: '#2563eb'
        };
        setPoints(prev => [...prev, newPoint]);
    }, [points.length]);

    const addLine = useCallback((point1: Point, point2: Point) => {
        const newLine: Line = {
            id: Date.now().toString(),
            point1,
            point2,
            color: '#dc2626'
        };
        setLines(prev => [...prev, newLine]);
    }, []);

    const addFunction = useCallback((expression: string, color: string = '#059669') => {
        const newFunction = analyzeExpression(expression, color);
        if (!newFunction) {
            return;
        }
        setFunctions(prev => [...prev, newFunction]);
        console.log(`Function added: ${newFunction.expr_str}, Type: ${newFunction.type}`);
    }, []);

    const addCircle = useCallback((center: Point, radius: number) => {
        const newCircle: Circle = {
            id: Date.now().toString(),
            center,
            radius,
            color: '#7c3aed'
        };
        setCircles(prev => [...prev, newCircle]);
    }, []);

    // const removeFunction = useCallback((id: string) => {
    //     setFunctions(prev => prev.filter(f => f.id !== id));
    // }, []);

    const remove = useCallback((id: string) => {
        setPoints(prev => prev.filter(p => p.id !== id));
        setLines(prev => prev.filter(l => l.id !== id));
        setFunctions(prev => prev.filter(f => f.id !== id));
        setCircles(prev => prev.filter(c => c.id !== id));
    }, []);

    const clearAll = useCallback(() => {
        setPoints([]);
        setLines([]);
        setFunctions([]);
        setCircles([]);
    }, []);

    function getVisibleRange(
        width: number,
        height: number,
        zoom: number,
        center: { x: number; y: number }
      ) {
        return {
          xMin: center.x - width / (2 * zoom),
          xMax: center.x + width / (2 * zoom),
          yMin: center.y - height / (2 * zoom),
          yMax: center.y + height / (2 * zoom),
        };
      }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <Calculator className="w-8 h-8 text-blue-600" />
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">GraphPlotter</h1>
                                <p className="text-sm text-gray-600">Interactive Mathematical Graphing Tool</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setShowExport(!showExport)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Export TikZ
                        </button>
                    </div>
                </div>
            </header>

            <div className="flex h-[calc(100vh-73px)]">
                {/* Left Sidebar */}
                <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
                    {/* Toolbar */}
                    <div className="p-4 border-b border-gray-200">
                        <Toolbar 
                            selectedTool={selectedTool}
                            onToolChange={setSelectedTool}
                            onClear={clearAll}
                        />
                    </div>

                    {/* Function Input */}
                    <div className="p-4 border-b border-gray-200">
                        <FunctionInput 
                            onAddFunction={addFunction}
                            functions={functions}
                        />
                    </div>

                    {/* Controls */}
                    <div className="p-4 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Zoom Level: {Math.round(zoom)}px/unit
                            </label>
                            <input
                                type="range"
                                min="5"
                                max="1000"
                                value={zoom}
                                onChange={(e) => setZoom(Number(e.target.value))}
                                className="w-full"
                            />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-xs text-gray-600">Center X</label>
                                <input
                                    type="number"
                                    value={center.x.toFixed(2)}
                                    onChange={(e) => setCenter(prev => ({ ...prev, x: Number(e.target.value) }))}
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                                    step="0.1"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-600">Center Y</label>
                                <input
                                    type="number"
                                    value={center.y.toFixed(2)}
                                    onChange={(e) => setCenter(prev => ({ ...prev, y: Number(e.target.value) }))}
                                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                                    step="0.1"
                                />
                            </div>
                        </div>

                        {/* Show Axes and Grid Options */}
                        <div className="flex items-center space-x-3">
                            <label className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    checked={showAxes}
                                    onChange={(e) => setShowAxes(e.target.checked)}
                                    className="form-checkbox h-4 w-4 text-blue-600"
                                />
                                <span className="text-sm text-gray-700">Show Axes</span>
                            </label>
                            <label className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    checked={showGrid}
                                    onChange={(e) => setShowGrid(e.target.checked)}
                                    className="form-checkbox h-4 w-4 text-blue-600"
                                />
                                <span className="text-sm text-gray-700">Show Grid</span>
                            </label>
                        </div>

                        {/* Object List */}
                        <div className="mt-6">
                            <h3 className="text-sm font-medium text-gray-700 mb-2">Objects</h3>
                            <div className="space-y-1 max-h-40 overflow-y-auto">
                                {/* {points.map(point => (
                                    <div key={point.id} className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded">
                                        <span>{point.label}: ({point.x.toFixed(2)}, {point.y.toFixed(2)})</span>
                                        <div 
                                            className="w-3 h-3 rounded-full" 
                                            style={{ backgroundColor: point.color }}
                                        />
                                    </div>
                                ))} */}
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
                                                onClick={() => remove(func.id)}
                                                className="text-red-400 hover:text-red-600"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {points.map(point => (
                                    <div
                                    key={point.id}
                                    className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                                >
                                    <div className="flex items-center space-x-2 flex-1 min-w-0">
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: point.color }}
                                        />
                                        <code className="text-xs font-mono truncate">{point.label}</code>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        <button
                                            onClick={() => remove(point.id)}
                                            className="text-red-400 hover:text-red-600"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>
                                ))}
                                {lines.map(line => (
                                    <div
                                        key={line.id}
                                        className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                                    >
                                        <div className="flex items-center space-x-2 flex-1 min-w-0">
                                            <div
                                                className="w-3 h-3 rounded-full"
                                                style={{ backgroundColor: line.color }}
                                            />
                                            <code className="text-xs font-mono truncate">
                                                {line.point1.label} - {line.point2.label}
                                            </code>
                                        </div>
                                        <div className="flex items-center space-x-1">
                                            <button
                                                onClick={() => remove(line.id)}
                                                className="text-red-400 hover:text-red-600"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {circles.map(circle => (
                                    <div
                                        key={circle.id}
                                        className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                                    >
                                        <div className="flex items-center space-x-2 flex-1 min-w-0">
                                            <div
                                                className="w-3 h-3 rounded-full"
                                                style={{ backgroundColor: circle.color }}
                                            />
                                            <code className="text-xs font-mono truncate">
                                                Center: ({circle.center.x.toFixed(2)}, {circle.center.y.toFixed(2)}), Radius: {circle.radius.toFixed(2)}
                                            </code>
                                        </div>
                                        <div className="flex items-center space-x-1">
                                            <button
                                                onClick={() => remove(circle.id)}
                                                className="text-red-400 hover:text-red-600"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Canvas Area */}
                <div className="flex-1 relative">
                    <GraphCanvas
                        width={window.innerWidth - 320 - (showExport ? 300 : 0)}
                        height={window.innerHeight - 73}
                        zoom={zoom}
                        center={center}
                        selectedTool={selectedTool}
                        points={points}
                        lines={lines}
                        functions={functions}
                        circles={circles}
                        showAxes={showAxes}
                        showGrid={showGrid}
                        onAddPoint={addPoint}
                        onAddLine={addLine}
                        onAddCircle={addCircle}
                        onCenterChange={setCenter}
                        onZoomChange={setZoom}
                    />
                </div>

                {/* Export Panel */}
                {showExport && (
                    <ExportPanel
                        points={points}
                        lines={lines}
                        functions={functions}
                        circles={circles}
                        zoom={zoom}
                        center={center}
                        showAxes={showAxes}
                        showGrid={showGrid}
                        visibleRange={getVisibleRange(
                            window.innerWidth - 320 - (showExport ? 300 : 0),
                            window.innerHeight - 73,
                            zoom,
                            center
                        )}
                        onClose={() => setShowExport(false)}
                    />
                )}
            </div>
        </div>
    );
}

export default App;