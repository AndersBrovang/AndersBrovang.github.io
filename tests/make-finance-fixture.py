"""Record what the financial-modelling-dashboard calculates, for tests/finance.test.js.

Usage: python tests/make-finance-fixture.py path/to/financial-modelling-dashboard > tests/fixtures/finance.json
Runs the model functions straight from app.py, without starting Streamlit.
"""

import ast
import json
import sys
from pathlib import Path

import numpy_financial as npf
import pandas as pd

source = (Path(sys.argv[1]) / "app.py").read_text(encoding="utf-8")
models = [n for n in ast.parse(source).body if isinstance(n, ast.FunctionDef)]
space = {"npf": npf, "pd": pd}
exec(compile(ast.Module(models, []), "app.py", "exec"), space)

dcf = []
for cf in (100000, 250000):
    for g in (-3, 0, 2, 5, 8):
        for r in (4, 5, 8, 12.5):
            for years in (1, 5, 10, 20):
                for terminal in (True, False):
                    _, total, later = space["build_dcf"](cf, g, r, years, terminal)
                    dcf.append([cf, g, r, years, terminal, float(total), float(later)])

loans = []
for amount, rate, years in ((250000, 5.5, 30), (2000000, 4, 30), (90000, 9.9, 3), (500000, 0.5, 20)):
    table, payment = space["build_schedule"](amount, rate, years)
    loans.append([amount, rate, years, float(payment), float(table["Interest"].sum()), float(table["Balance"].iloc[len(table) // 2])])

json.dump({"dcf": dcf, "loans": loans}, sys.stdout)
