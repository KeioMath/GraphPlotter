import { parse } from "mathjs";
import nerdamer from 'nerdamer';
import 'nerdamer/Solve';
import { type GraphFunction } from "../types/graph";



export function analyzeExpression(expression: string, color: string): GraphFunction | null {
  let type: string = "";
  let mathNode;
  let variables: string[] = [];
  let exprStr = expression;


  // タプル(f(t), g(t)), 方程式f(x, y) = g(x, y), 関数f(x), g(y) のどの形かを正規表現で判定
  const tupleMatch = expression.match(/^\((.*),(.*)\)$/);
  const equationMatch = expression.match(/^(.*)=(.*)$/);

  if (tupleMatch) {
    // タプルを個別に parse
    let xNode, yNode;
    try {
      xNode = parse(tupleMatch[1].trim());
      yNode = parse(tupleMatch[2].trim());
    } catch (error) {
      console.error("Error parsing tuple:", expression, error);
      return null;
    }
    mathNode = [xNode, yNode]; // 配列で保持
    if (tupleMatch[1].includes('t') || tupleMatch[2].includes('t')) {
      type = "parameterized_by_t"; // パラメータ t に依存するタプル
    } else {
      type = "tuple"; // 単なるタプル
    }
  } else if (equationMatch) {
    const sol = nerdamer.solveEquations(expression, 'y'); 
    if (!sol || sol.length === 0) {
      console.error("No solution found for equation:", expression);
      return null;
    }
    type = "multivalued_function_of_x"; // 明示的なxの関数として扱う
    exprStr = sol.map(eq => eq.toString()).join(', '); // 複数の解を文字列に変換
    try{
      mathNode = sol.map(eq => parse(eq.toString()));
    } catch (error) {
      console.error("Error parsing equation:", expression, error);
      return null;
    }
  } else {
    try {
      variables = nerdamer(expression).variables(); // ['x','y','a',...]
    } catch {
      console.log("Error parsing expression:", expression);
      return null;
    }
    if (variables.length === 0) type = "constant";
    else if (variables.length === 1 && variables.includes("x")) type = "function_of_x";
    else if (variables.length === 1 && variables.includes("y")) type = "function_of_y";
    else type = "general";
    try {
      mathNode = parse(expression);
    } catch (error) {
      console.error("Error parsing expression:", expression, error);
      return null;
    }
  }

  try {
      return {
        expr_str: exprStr,
        mathjs: mathNode,
        compiled: Array.isArray(mathNode) ? mathNode.map(n => n.compile()) : mathNode.compile(),
        type,
        color,
        visible: true,
        id: Date.now().toString()
      };
    } catch (error) {
      console.error("Error parsing expression:", expression, error);
      return null;
    }
}

export function formatCoordinate(value: number, precision: number = 2): string {
    return value.toFixed(precision);
}

export function distance(x1: number, y1: number, x2: number, y2: number): number {
    return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

export function midpoint(x1: number, y1: number, x2: number, y2: number): { x: number; y: number } {
    return {
        x: (x1 + x2) / 2,
        y: (y1 + y2) / 2
    };
}

export function slope(x1: number, y1: number, x2: number, y2: number): number {
    if (x2 === x1) return Infinity;
    return (y2 - y1) / (x2 - x1);
}