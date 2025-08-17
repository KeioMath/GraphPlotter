# Pythonで数式を解析するやつ．ブラウザ上で動かせないので未使用

import json
import sys

import sympy
from sympy.parsing.sympy_parser import T


def sympy_to_ast(expr):
    """Sympy式を簡易AST形式のdictに変換"""
    if expr.is_Atom:  # シンボルや数字
        return str(expr)
    else:
        return {
            "op": expr.func.__name__,
            "args": [sympy_to_ast(arg) for arg in expr.args]
        }

def analyze_expression(expression: str):
    expr = sympy.parse_expr(expression, transformations=T[:]).simplify()
    symbols = expr.free_symbols

    graph_vars = {sympy.Symbol("x"), sympy.Symbol("y")}
    vars_used = [str(s) for s in symbols]
    params = [str(s) for s in symbols if s not in graph_vars]

    expr_type = None
    solved_form = None

    if symbols == {sympy.Symbol("x")}:
        expr_type = "function_of_x"

    elif symbols == {sympy.Symbol("y")}:
        expr_type = "function_of_y"

    elif symbols == {sympy.Symbol("x"), sympy.Symbol("y")}:
        expr_type = "implicit_relation"

        # 優先: y=f(x)
        try:
            sol_y = sympy.solve(expr, sympy.Symbol("y"))
            if sol_y:
                if len(sol_y) == 1:
                    solved_form = {
                        "type": "function_of_x",
                        "expression_str": str(sol_y[0]),
                        "expression_ast": sympy_to_ast(sol_y[0])
                    }
                else:
                    solved_form = {
                        "type": "multivalued_function_of_x",
                        "expressions_str": [str(s) for s in sol_y],
                        "expressions_ast": [sympy_to_ast(s) for s in sol_y]
                    }
        except Exception:
            pass

        # 次点: x=f(y)
        if solved_form is None:
            try:
                sol_x = sympy.solve(expr, sympy.Symbol("x"))
                if sol_x:
                    if len(sol_x) == 1:
                        solved_form = {
                            "type": "function_of_y",
                            "expression_str": str(sol_x[0]),
                            "expression_ast": sympy_to_ast(sol_x[0])
                        }
                    else:
                        solved_form = {
                            "type": "multivalued_function_of_y",
                            "expressions_str": [str(s) for s in sol_x],
                            "expressions_ast": [sympy_to_ast(s) for s in sol_x]
                        }
            except Exception:
                pass

    elif not symbols:
        expr_type = "constant"

    else:
        expr_type = "parametric_or_other"

    return {
        "expr_str": str(expr),
        "expr_ast": sympy_to_ast(expr),
        "type": expr_type,
        "variables": vars_used,
        "parameters": params,
        "solved_form": solved_form
    }

if __name__ == "__main__":
    expression = sys.argv[1] if len(sys.argv) > 1 else "0"
    result = analyze_expression(expression)
    print(json.dumps(result, ensure_ascii=False))
