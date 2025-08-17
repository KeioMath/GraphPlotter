import React, { useCallback, useEffect, useRef, useState } from 'react';
import { type GraphFunction, type Line, type Point, type Tool } from '../types/graph';

const smoothness = 5; // Adjust for smoother curves

interface GraphCanvasProps {
    width: number;
    height: number;
    zoom: number;
    center: { x: number; y: number };
    selectedTool: Tool;
    points: Point[];
    lines: Line[];
    functions: GraphFunction[];
    onAddPoint: (x: number, y: number) => void;
    onAddLine: (point1: Point, point2: Point) => void;
    onCenterChange: (center: { x: number; y: number }) => void;
    onZoomChange: (zoom: number) => void;
}

export const GraphCanvas: React.FC<GraphCanvasProps> = ({
    width,
    height,
    zoom,
    center,
    selectedTool,
    points,
    lines,
    functions,
    onAddPoint,
    onAddLine,
    onCenterChange,
    onZoomChange,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [selectedPoint, setSelectedPoint] = useState<Point | null>(null);
    const [hoveredPoint, setHoveredPoint] = useState<Point | null>(null);

    const screenToGraph = useCallback((screenX: number, screenY: number) => {
        const x = (screenX - width / 2) / zoom + center.x;
        const y = -(screenY - height / 2) / zoom + center.y;
        return { x, y };
    }, [width, height, zoom, center]);

    const graphToScreen = useCallback((graphX: number, graphY: number) => {
        const x = (graphX - center.x) * zoom + width / 2;
        const y = -(graphY - center.y) * zoom + height / 2;
        return { x, y };
    }, [width, height, zoom, center]);

    const drawGrid = useCallback((ctx: CanvasRenderingContext2D) => {
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 0.5;
        
        const step = zoom < 20 ? 5 : zoom < 40 ? 2 : 1;
        const minX = Math.floor((center.x - width / (2 * zoom)) / step) * step;
        const maxX = Math.ceil((center.x + width / (2 * zoom)) / step) * step;
        const minY = Math.floor((center.y - height / (2 * zoom)) / step) * step;
        const maxY = Math.ceil((center.y + height / (2 * zoom)) / step) * step;

        // Vertical grid lines
        for (let x = minX; x <= maxX; x += step) {
            const screenX = graphToScreen(x, 0).x;
            ctx.beginPath();
            ctx.moveTo(screenX, 0);
            ctx.lineTo(screenX, height);
            ctx.stroke();
        }

        // Horizontal grid lines
        for (let y = minY; y <= maxY; y += step) {
            const screenY = graphToScreen(0, y).y;
            ctx.beginPath();
            ctx.moveTo(0, screenY);
            ctx.lineTo(width, screenY);
            ctx.stroke();
        }
    }, [graphToScreen, width, height, zoom, center]);

    const drawAxes = useCallback((ctx: CanvasRenderingContext2D) => {
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 1.5;

        // X-axis
        const xAxisY = graphToScreen(0, 0).y;
        if (xAxisY >= 0 && xAxisY <= height) {
            ctx.beginPath();
            ctx.moveTo(0, xAxisY);
            ctx.lineTo(width, xAxisY);
            ctx.stroke();
        }

        // Y-axis
        const yAxisX = graphToScreen(0, 0).x;
        if (yAxisX >= 0 && yAxisX <= width) {
            ctx.beginPath();
            ctx.moveTo(yAxisX, 0);
            ctx.lineTo(yAxisX, height);
            ctx.stroke();
        }

        // Draw axis labels
        ctx.fillStyle = '#374151';
        ctx.font = '12px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';

        const step = zoom < 20 ? 5 : zoom < 40 ? 2 : 1;
        const minX = Math.floor((center.x - width / (2 * zoom)) / step) * step;
        const maxX = Math.ceil((center.x + width / (2 * zoom)) / step) * step;

        for (let x = minX; x <= maxX; x += step) {
            if (x === 0) continue;
            const screenPos = graphToScreen(x, 0);
            if (screenPos.y + 15 < height) {
                ctx.fillText(x.toString(), screenPos.x, screenPos.y + 5);
            }
        }

        const minY = Math.floor((center.y - height / (2 * zoom)) / step) * step;
        const maxY = Math.ceil((center.y + height / (2 * zoom)) / step) * step;

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';

        for (let y = minY; y <= maxY; y += step) {
            if (y === 0) continue;
            const screenPos = graphToScreen(0, y);
            if (screenPos.x + 30 < width) {
                ctx.fillText(y.toString(), screenPos.x + 5, screenPos.y);
            }
        }
    }, [graphToScreen, width, height, zoom, center]);

    const drawFunctions = useCallback((ctx: CanvasRenderingContext2D) => {
        functions.forEach(func => {
            if (!func.visible) return;

            ctx.strokeStyle = func.color;
            ctx.lineWidth = 2;
            

            let started = false;
            const minX = center.x - width / (2 * zoom);
            const maxX = center.x + width / (2 * zoom);
            const minY = center.y - height / (2 * zoom);
            const maxY = center.y + height / (2 * zoom);

            ctx.beginPath();
            if (func.type === 'constant' && !Array.isArray(func.compiled)) {
                // Draw horizontal line for constant functions
                
                const y = func.compiled.evaluate({ x: center.x });
                let screenPos = graphToScreen(minX, y);
                ctx.moveTo(screenPos.x, screenPos.y);
                screenPos = graphToScreen(maxX, y);
                ctx.lineTo(screenPos.x, screenPos.y);
                
            } else if(func.type === 'function_of_x' && !Array.isArray(func.compiled)) {
                // Draw function of x
                const step = (maxX - minX) / width / smoothness;
                for (let x = minX; x <= maxX; x += step) {
                    const y = func.compiled.evaluate({ x });
                    if (!isNaN(y) && isFinite(y) && y >= minY && y <= maxY) {
                        const screenPos = graphToScreen(x, y);
                        if (!started) {
                            ctx.moveTo(screenPos.x, screenPos.y);
                            started = true;
                        } else {
                            ctx.lineTo(screenPos.x, screenPos.y);
                        }
                    } else {
                        started = false;
                    }
                }
            } else if(func.type === 'multivalued_function_of_x' && Array.isArray(func.compiled)) {
                for(const subFunc of func.compiled) {
                    const step = (maxX - minX) / width / smoothness;
                    for (let x = minX; x <= maxX; x += step) {
                        const y = subFunc.evaluate({ x });
                        if (!isNaN(y) && isFinite(y) && y >= minY && y <= maxY) {
                            const screenPos = graphToScreen(x, y);
                            if (!started) {
                                ctx.moveTo(screenPos.x, screenPos.y);
                                started = true;
                            } else {
                                ctx.lineTo(screenPos.x, screenPos.y);
                            }
                        } else {
                            started = false;
                        }
                    }
                    started = false;
                }
            }
             else if (func.type === 'function_of_y' && !Array.isArray(func.compiled)) {
                // Draw function of y
                ctx.beginPath();
                const step = (maxY - minY) / height / smoothness;
                for (let y = minY; y <= maxY; y += step) {
                    const x = func.compiled.evaluate({ y });
                    if (!isNaN(x) && isFinite(x) && x >= minX && x <= maxX) {
                        const screenPos = graphToScreen(x, y);
                        if (!started) {
                            ctx.moveTo(screenPos.x, screenPos.y);
                            started = true;
                        } else {
                            ctx.lineTo(screenPos.x, screenPos.y);
                        }
                    } else {
                        started = false;
                    }
                }
            } else if (func.type === 'parameterized_by_t' && Array.isArray(func.compiled)) {
                // Draw parameterized function
                const stepT = 0.01 / smoothness;
                const minT = 0; 
                const maxT = 1; 
                for (let t = minT; t <= maxT; t += stepT) {
                    const x = func.compiled[0].evaluate({ t });
                    const y = func.compiled[1].evaluate({ t });
                    if (!isNaN(x) && isFinite(x) && !isNaN(y) && isFinite(y)) {
                        const screenPos = graphToScreen(x, y);
                        if (!started) {
                            ctx.moveTo(screenPos.x, screenPos.y);
                            started = true;
                        } else {
                            ctx.lineTo(screenPos.x, screenPos.y);
                        }
                    } else {
                        started = false;
                    }
                }
            }
            ctx.stroke();
        });
    }, [functions, graphToScreen, width, zoom, center]);

    const drawPoints = useCallback((ctx: CanvasRenderingContext2D) => {
        points.forEach(point => {
            const screenPos = graphToScreen(point.x, point.y);
            
            ctx.fillStyle = point.color;
            ctx.strokeStyle = point === hoveredPoint ? '#1f2937' : '#ffffff';
            ctx.lineWidth = 2;
            
            ctx.beginPath();
            ctx.arc(screenPos.x, screenPos.y, 6, 0, 2 * Math.PI);
            ctx.fill();
            ctx.stroke();

            // Draw label
            ctx.fillStyle = '#374151';
            ctx.font = '12px system-ui';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(point.label, screenPos.x, screenPos.y - 10);
        });
    }, [points, graphToScreen, hoveredPoint]);

    const drawLines = useCallback((ctx: CanvasRenderingContext2D) => {
        lines.forEach(line => {
            const pos1 = graphToScreen(line.point1.x, line.point1.y);
            const pos2 = graphToScreen(line.point2.x, line.point2.y);

            ctx.strokeStyle = line.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(pos1.x, pos1.y);
            ctx.lineTo(pos2.x, pos2.y);
            ctx.stroke();
        });
    }, [lines, graphToScreen]);

    const draw = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, width, height);
        
        drawGrid(ctx);
        drawAxes(ctx);
        drawFunctions(ctx);
        drawLines(ctx);
        drawPoints(ctx);
    }, [width, height, drawGrid, drawAxes, drawFunctions, drawLines, drawPoints]);

    useEffect(() => {
        draw();
    }, [draw]);

    const handleMouseDown = (e: React.MouseEvent) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;

        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const graphPos = screenToGraph(mouseX, mouseY);

        if (selectedTool === 'move') {
            setIsDragging(true);
            setDragStart({ x: mouseX, y: mouseY });
        } else if (selectedTool === 'point') {
            onAddPoint(Math.round(graphPos.x * 10) / 10, Math.round(graphPos.y * 10) / 10);
        } else if (selectedTool === 'line' && selectedPoint) {
            const clickedPoint = points.find(point => {
                const screenPos = graphToScreen(point.x, point.y);
                const distance = Math.sqrt((mouseX - screenPos.x) ** 2 + (mouseY - screenPos.y) ** 2);
                return distance < 10;
            });

            if (clickedPoint && clickedPoint !== selectedPoint) {
                onAddLine(selectedPoint, clickedPoint);
                setSelectedPoint(null);
            }
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;

        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        if (isDragging && selectedTool === 'move') {
            const deltaX = (mouseX - dragStart.x) / zoom;
            const deltaY = -(mouseY - dragStart.y) / zoom;
            onCenterChange({
                x: center.x - deltaX,
                y: center.y - deltaY
            });
            setDragStart({ x: mouseX, y: mouseY });
        }

        // Check for point hover
        const hoveredPoint = points.find(point => {
            const screenPos = graphToScreen(point.x, point.y);
            const distance = Math.sqrt((mouseX - screenPos.x) ** 2 + (mouseY - screenPos.y) ** 2);
            return distance < 10;
        });
        setHoveredPoint(hoveredPoint || null);
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();
        const newZoom = Math.max(10, Math.min(100, zoom - e.deltaY * 0.1));
        onZoomChange(newZoom);
    };

    const handleClick = (e: React.MouseEvent) => {
        if (selectedTool === 'line') {
            const rect = canvasRef.current?.getBoundingClientRect();
            if (!rect) return;

            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            const clickedPoint = points.find(point => {
                const screenPos = graphToScreen(point.x, point.y);
                const distance = Math.sqrt((mouseX - screenPos.x) ** 2 + (mouseY - screenPos.y) ** 2);
                return distance < 10;
            });

            if (clickedPoint) {
                setSelectedPoint(selectedPoint === clickedPoint ? null : clickedPoint);
            }
        }
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
    
        const handleWheel = (e: WheelEvent) => {
            e.preventDefault(); // passive イベントでも効く
            const newZoom = Math.max(5, Math.min(1000, zoom - e.deltaY * 0.1));
            onZoomChange(newZoom);
        };
    
        const handleMouseDown = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            if (selectedTool === 'move') {
                setIsDragging(true);
                setDragStart({ x: mouseX, y: mouseY });
            }
        };
    
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging) return;
            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            const deltaX = (mouseX - dragStart.x) / zoom;
            const deltaY = -(mouseY - dragStart.y) / zoom;
            onCenterChange({
                x: center.x - deltaX,
                y: center.y - deltaY
            });
            setDragStart({ x: mouseX, y: mouseY });
        };
    
        const handleMouseUp = () => {
            setIsDragging(false);
        };
    
        // DOM に直接イベントを登録
        canvas.addEventListener('wheel', handleWheel, { passive: false });
        canvas.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    
        return () => {
            canvas.removeEventListener('wheel', handleWheel);
            canvas.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [zoom, selectedTool, isDragging, dragStart, center]);

    return(
        <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="cursor-crosshair bg-white"
        />
    )
    // return (
    //     <canvas
    //         ref={canvasRef}
    //         width={width}
    //         height={height}
    //         className="cursor-crosshair bg-white"
    //         onMouseDown={handleMouseDown}
    //         onMouseMove={handleMouseMove}
    //         onMouseUp={handleMouseUp}
    //         onWheel={handleWheel}
    //         onClick={handleClick}
    //         style={{
    //             cursor: selectedTool === 'move' ? (isDragging ? 'grabbing' : 'grab') : 'crosshair'
    //         }}
    //     />
    // );
};