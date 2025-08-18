import { type EvalFunction, type MathNode } from 'mathjs';

export interface Point {
    id: string;
    x: number;
    y: number;
    label: string;
    color: string;
}

export interface Line {
    id: string;
    point1: Point;
    point2: Point;
    color: string;
}

export interface Circle {
    id: string;
    center: Point;
    radius: number;
    color: string;
}

export interface GraphFunction {
    id: string;
    expr_str: string;
    mathjs: MathNode | MathNode[];
    compiled: EvalFunction | EvalFunction[];
    type: string;
    color: string;
    visible: boolean;
}

export type Tool = 'move' | 'point' | 'line' | 'function' | 'circle';

export interface GraphState {
    zoom: number;
    center: { x: number; y: number };
    gridVisible: boolean;
    axesVisible: boolean;
}

// return {
//     expr_str: expression,
//     compiled: expr.compile(),
//     type,
//     variables,
//     parameters: params,
//     solved_form: null
//   };