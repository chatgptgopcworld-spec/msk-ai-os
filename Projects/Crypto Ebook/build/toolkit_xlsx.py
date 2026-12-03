"""SK Trading Toolkit (Excel). All results are live formulas; sample inputs are hypothetical."""
import pathlib

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

OUT = pathlib.Path(__file__).parent.parent / "deliverables" / "SK-Trading-Toolkit.xlsx"

NIGHT, GOLD, PAPER, INPUT, LINE = "0B0E11", "F0B90B", "FBF8F1", "FFF4CE", "E3DBC6"
thin = Side(style="thin", color=LINE)
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)


def fill(c):
    return PatternFill("solid", fgColor=c)


def sheet(wb, name, title, sub, widths):
    ws = wb.create_sheet(name)
    ws.sheet_view.showGridLines = False
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for col in range(1, len(widths) + 1):
        ws.cell(1, col).fill = fill(NIGHT)
        ws.cell(2, col).fill = fill(NIGHT)
    ws["A1"] = title
    ws["A1"].font = Font(name="Georgia", size=17, color="FFFFFF")
    ws["A2"] = sub
    ws["A2"].font = Font(size=9, color=GOLD)
    ws.row_dimensions[1].height = 30
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToHeight = 0
    return ws


def label(ws, ref, text, bold=False):
    ws[ref] = text
    ws[ref].font = Font(bold=bold, size=10, color="131826")
    ws[ref].border = BOX
    ws[ref].alignment = Alignment(vertical="center", wrap_text=True)


def inp(ws, ref, value, fmt=None):
    c = ws[ref]
    c.value = value
    c.fill = fill(INPUT)
    c.border = BOX
    c.font = Font(color="1F3A93", bold=True)
    if fmt:
        c.number_format = fmt


def out(ws, ref, formula, fmt=None, bold=False):
    c = ws[ref]
    c.value = formula
    c.border = BOX
    c.fill = fill("FFFFFF")
    c.font = Font(bold=bold, color="131826")
    if fmt:
        c.number_format = fmt


def header(ws, row, col, names):
    for i, n in enumerate(names):
        c = ws.cell(row, col + i, n)
        c.fill = fill(NIGHT)
        c.font = Font(bold=True, size=9, color="FCD535")
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = BOX


def note(ws, ref, text, color="6A7080"):
    ws[ref] = text
    ws[ref].font = Font(italic=True, size=9, color=color)


USD, PCT, NUM = '"$"#,##0.00', "0.00%", "#,##0.0000"


def build():
    wb = Workbook()
    wb.remove(wb.active)

    # ---------------- start
    ws = sheet(wb, "Start Here", "SK Trading Toolkit", "Companion to Advanced Crypto Trading, Premium Edition", [26, 90])
    rows = [("How to use", "Type only in the pale yellow cells. Everything else is calculated."),
            ("Position Sizer", "One entry, one stop: how large may the position be?"),
            ("3-Entry Planner", "The 20 / 20 / 60 rule for longs and shorts, sized from your stop."),
            ("Signal Scorecard", "The 100-point checklist with hard vetoes."),
            ("Journal", "200 trades. Statistics update on the Dashboard."),
            ("Dashboard", "Win rate, expectancy, profit factor, drawdown."),
            ("Portfolio", "20 / 20 / 60 rebalancer."),
            ("Profit Planner", "Free-roll rule, profit split and re-entry size."),
            ("Important", "Education only, not financial advice. Pre-filled values are hypothetical examples. Results ignore funding and slippage unless you enter them.")]
    for i, (a, b) in enumerate(rows, 4):
        label(ws, f"A{i}", a, True)
        label(ws, f"B{i}", b)
        ws.row_dimensions[i].height = 28

    # ---------------- position sizer
    ws = sheet(wb, "Position Sizer", "Position Sizer", "Size = money at risk ÷ stop distance", [34, 20, 4, 18, 18])
    for r, (a, v, f) in enumerate([("Account size", 5000, USD), ("Risk per trade (%)", 0.01, PCT), ("Entry price", 100, NUM),
                                   ("Stop-loss price", 92, NUM), ("Leverage (1 = spot)", 3, '0"×"'), ("Round-trip fees (% of position)", 0.001, PCT)], 4):
        label(ws, f"A{r}", a)
        inp(ws, f"B{r}", v, f)
    outs = [(11, "Direction", '=IF(B7<B6,"LONG",IF(B7>B6,"SHORT","CHECK STOP"))', None),
            (12, "Money at risk", "=B4*B5", USD),
            (13, "Stop distance", "=IF(B6>0,ABS(B6-B7)/B6,0)", PCT),
            (14, "Position size (fees included)", "=IF(B13>0,B12/(B13+B9),0)", USD),
            (15, "Quantity (coins)", "=IF(B6>0,B14/B6,0)", NUM),
            (16, "Margin required", "=IF(B8>0,B14/B8,0)", USD),
            (17, "Liquidation distance, roughly 1 ÷ leverage", '=IF(B8>1,1/B8,"spot")', PCT),
            (18, "Check", '=IF(B13=0,"Enter a stop",IF(B8<=1,IF(B14>B4,"Larger than account: reduce risk","OK"),IF(B13>=0.8/B8,"DANGER: stop too close to liquidation",IF(B16>B4,"Margin exceeds account","OK"))))', None)]
    for r, a, f, fm in outs:
        label(ws, f"A{r}", a, True)
        out(ws, f"B{r}", f, fm, r == 14)
    header(ws, 3, 4, ["Target (R)", "Price"])
    for i, rr in enumerate((1, 1.5, 2, 3, 4), 4):
        inp(ws, f"D{i}", rr, '0.0"R"')
        out(ws, f"E{i}", f'=IF($B$7<$B$6,$B$6+D{i}*($B$6-$B$7),$B$6-D{i}*($B$7-$B$6))', NUM)
    ws.conditional_formatting.add("B18", FormulaRule(formula=['$B$18<>"OK"'], fill=fill("F7D4D0")))

    # ---------------- 3-entry planner
    ws = sheet(wb, "3-Entry Planner", "3-Entry Planner · 20 / 20 / 60", "Average price assumes all three entries fill; size makes the full stop equal your risk budget",
               [30, 18, 18, 18, 18, 18])
    for r, (a, v, f) in enumerate([("Direction", "LONG", None), ("Account size", 1000, USD), ("Risk per trade (%)", 0.01, PCT),
                                   ("Stop-loss price", 91, NUM), ("Target 1", 103, NUM), ("Target 2", 108, NUM), ("Leverage", 3, '0"×"')], 4):
        label(ws, f"A{r}", a)
        inp(ws, f"B{r}", v, f)
    dv = DataValidation(type="list", formula1='"LONG,SHORT"', allow_blank=False)
    ws.add_data_validation(dv)
    dv.add("B4")
    header(ws, 12, 1, ["Entry", "Price", "Weight", "Order size ($)", "Quantity", "RSI trigger"])
    for i, (nm, pr, wt, lg) in enumerate((("Entry 1", 100, .2, "30 / 70"), ("Entry 2", 97, .2, "24 / 80"), ("Entry 3", 93, .6, "16-18 / 92-95")), 13):
        label(ws, f"A{i}", nm, True)
        inp(ws, f"B{i}", pr, NUM)
        inp(ws, f"C{i}", wt, "0%")
        out(ws, f"D{i}", f"=$B$21*C{i}", USD)
        out(ws, f"E{i}", f"=IF(B{i}>0,D{i}/B{i},0)", NUM)
        label(ws, f"F{i}", lg)
    res = [(17, "Weights total (must be 100%)", "=SUM(C13:C15)", "0%"),
           (18, "Average price (all filled)", "=SUM(C13:C15)/SUMPRODUCT(C13:C15,1/B13:B15)", NUM),
           (19, "Stop distance from average", "=ABS(B18-B7)/B18", PCT),
           (20, "Money at risk", "=B5*B6", USD),
           (21, "Maximum total position", "=IF(B19>0,B20/B19,0)", USD),
           (22, "Margin at chosen leverage", "=IF(B10>0,B21/B10,0)", USD),
           (23, "Reward : risk at target 1", '=IF(B4="LONG",(B8-B18)/(B18-B7),(B18-B8)/(B7-B18))', '0.00" : 1"'),
           (24, "Reward : risk at target 2", '=IF(B4="LONG",(B9-B18)/(B18-B7),(B18-B9)/(B7-B18))', '0.00" : 1"'),
           (25, "Loss if only entry 1 fills, then stop", '=D13*ABS(B13-B7)/B13', USD),
           (26, "Loss if entries 1-2 fill, then stop", '=D13*ABS(B13-B7)/B13+D14*ABS(B14-B7)/B14', USD),
           (27, "Loss if all fill, then stop", '=D13*ABS(B13-B7)/B13+D14*ABS(B14-B7)/B14+D15*ABS(B15-B7)/B15', USD),
           (28, "Check", '=IF(ROUND(B17,4)<>1,"Weights must total 100%",IF(AND(B4="LONG",NOT(AND(B7<MIN(B13:B15),B13>B14,B14>B15))),"LONG needs falling entries and a stop below them",'
                         'IF(AND(B4="SHORT",NOT(AND(B7>MAX(B13:B15),B13<B14,B14<B15))),"SHORT needs rising entries and a stop above them",IF(B23<1.5,"Target 1 pays under 1.5 : 1: skip",IF(B19>=0.8/B10,"DANGER: stop too close to liquidation","OK")))))', None)]
    for r, a, f, fm in res:
        label(ws, f"A{r}", a, True)
        out(ws, f"B{r}", f, fm, r == 21)
    ws.merge_cells("B28:F28")
    ws.conditional_formatting.add("B28:F28", FormulaRule(formula=['$B$28<>"OK"'], fill=fill("F7D4D0")))
    note(ws, "A30", "For a SHORT, enter rising prices (for example 100, 103, 107), a stop above them (110) and targets below (96, 92).")

    # ---------------- scorecard
    from c4 import SCORE
    ws = sheet(wb, "Signal Scorecard", "100-Point Signal Scorecard", "Select YES or NO. Weights are a decision framework and are not backtested.", [78, 10, 12, 12])
    header(ws, 4, 1, ["Condition", "Points", "Met?", "Score"])
    yn = DataValidation(type="list", formula1='"YES,NO"', allow_blank=True)
    ws.add_data_validation(yn)
    for i, (t, pts, _m) in enumerate(SCORE, 5):
        label(ws, f"A{i}", t)
        out(ws, f"B{i}", pts)
        inp(ws, f"C{i}", "NO")
        yn.add(f"C{i}")
        out(ws, f"D{i}", f'=IF(C{i}="YES",B{i},0)')
    label(ws, "A12", "TOTAL", True)
    out(ws, "D12", "=SUM(D5:D11)", None, True)
    header(ws, 14, 1, ["Hard veto (YES cancels the trade)", "", "Veto?", ""])
    vetoes = ["No invalidation price defined", "First target pays less than 1.5 times the risk", "Daily loss limit already reached",
              "Reason for entry is FOMO or revenge", "Major scheduled event inside the trade window", "I cannot explain the trade in two sentences"]
    for i, t in enumerate(vetoes, 15):
        label(ws, f"A{i}", t)
        inp(ws, f"C{i}", "NO")
        yn.add(f"C{i}")
    label(ws, "A22", "VERDICT", True)
    ws.merge_cells("B22:D22")
    out(ws, "B22", '=IF(COUNTIF(C15:C20,"YES")>0,"VETOED: NO TRADE",IF(D12>=75,"FULL PLANNED RISK",IF(D12>=60,"HALF SIZE","NO TRADE")))', None, True)
    ws.conditional_formatting.add("B22", FormulaRule(formula=['$B$22="FULL PLANNED RISK"'], fill=fill("CDEBDD")))
    ws.conditional_formatting.add("B22", FormulaRule(formula=['$B$22="HALF SIZE"'], fill=fill("FCEBB6")))
    ws.conditional_formatting.add("B22", FormulaRule(formula=['LEFT($B$22,1)<>"F"'], fill=fill("F7D4D0")))

    # ---------------- journal
    N = 200
    ws = sheet(wb, "Journal", "Trade Journal", "One row per closed trade. Size = position value in dollars. Delete the three sample rows before you start.",
               [6, 12, 13, 8, 12, 12, 12, 12, 10, 12, 9, 8, 24, 30, 12, 12])
    cols = ["#", "Date", "Pair", "L / S", "Avg entry", "Stop", "Avg exit", "Size ($)", "Fees ($)", "Net P&L ($)", "R", "Score", "Rule broken?", "Lesson", "Cum. R", "Drawdown R"]
    header(ws, 4, 1, cols)
    ls = DataValidation(type="list", formula1='"L,S"', allow_blank=True)
    ws.add_data_validation(ls)
    samples = [["2026-01-05", "SAMPLE/USDT", "L", 1.886, 1.76, 2.15, 150, 0.3, 80, "", "hypothetical"],
               ["2026-01-08", "SAMPLE/USDT", "S", 104.72, 110, 110, 198, 0.4, 65, "", "hypothetical"],
               ["2026-01-12", "SAMPLE/USDT", "L", 95.12, 91, 103, 231, 0.5, 75, "", "hypothetical"]]
    for k in range(N):
        r = 5 + k
        ws.cell(r, 1, k + 1).border = BOX
        s = samples[k] if k < len(samples) else [None] * 11
        for col, val, fm in zip((2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14), s, ("yyyy-mm-dd", None, None, NUM, NUM, NUM, USD, USD, None, None, None)):
            c = ws.cell(r, col, val if val != "" else None)
            c.fill = fill(INPUT)
            c.border = BOX
            if fm:
                c.number_format = fm
        ls.add(f"D{r}")
        have = f"COUNT(E{r}:H{r})=4"
        out(ws, f"J{r}", f'=IF(AND({have},E{r}>0,OR(D{r}="L",D{r}="S")),IF(D{r}="L",1,-1)*(G{r}-E{r})/E{r}*H{r}-I{r},"")', USD)
        out(ws, f"K{r}", f'=IF(AND(ISNUMBER(J{r}),E{r}<>F{r}),J{r}/(ABS(E{r}-F{r})/E{r}*H{r}),"")', "0.00")
        out(ws, f"O{r}", f'=IF(ISNUMBER(K{r}),SUM($K$5:K{r}),"")', "0.00")
        out(ws, f"P{r}", f'=IF(ISNUMBER(O{r}),O{r}-MAX(0,MAX($O$5:O{r})),"")', "0.00")
    ws.freeze_panes = "E5"
    last = 4 + N
    ws.conditional_formatting.add(f"J5:K{last}", FormulaRule(formula=['AND(ISNUMBER(J5),J5<0)'], font=Font(color="B23A33", bold=True)))
    ws.conditional_formatting.add(f"J5:K{last}", FormulaRule(formula=['AND(ISNUMBER(J5),J5>0)'], font=Font(color="0E7C61", bold=True)))

    # ---------------- dashboard
    ws = sheet(wb, "Dashboard", "Performance Dashboard", "Calculated from the Journal. Under 30 trades, treat every number as noise.", [34, 20, 4, 60])
    J, K, P = f"Journal!J5:J{last}", f"Journal!K5:K{last}", f"Journal!P5:P{last}"
    metrics = [("Closed trades", f"=COUNT({K})", "0"), ("Winning trades", f'=COUNTIF({K},">0")', "0"), ("Win rate", "=IF(B4>0,B5/B4,0)", PCT),
               ("Average winner (R)", f'=IFERROR(AVERAGEIF({K},">0"),0)', "0.00"), ("Average loser (R)", f'=IFERROR(AVERAGEIF({K},"<0"),0)', "0.00"),
               ("Expectancy per trade (R)", f"=IF(B4>0,AVERAGE({K}),0)", "+0.00;-0.00"), ("Total result (R)", f"=SUM({K})", "+0.00;-0.00"),
               ("Net profit / loss ($)", f"=SUM({J})", USD), ("Profit factor", f'=IFERROR(SUMIF({J},">0")/-SUMIF({J},"<0"),"n/a")', "0.00"),
               ("Maximum drawdown (R)", f"=MIN(0,MIN({P}))", "0.00"), ("Trades with a broken rule note", f'=COUNTIF(Journal!M5:M{last},"?*")', "0"),
               ("Verdict", '=IF(B4<30,"Keep logging: sample too small",IF(B9<=0,"Not profitable: stay on paper",IF(B12<>"n/a",IF(B12<1.3,"Thin edge: reduce risk","Positive so far: keep risk constant"),"Positive so far")))', None)]
    for r, (a, f, fm) in enumerate(metrics, 4):
        label(ws, f"A{r}", a, True)
        out(ws, f"B{r}", f, fm, r in (9, 15))
    ws.column_dimensions["B"].width = 38
    from openpyxl.chart import LineChart, Reference
    ch = LineChart()
    ch.title, ch.height, ch.width, ch.legend = "Equity curve (cumulative R)", 8, 20, None
    ch.add_data(Reference(wb["Journal"], min_col=15, min_row=4, max_row=104), titles_from_data=True)
    ch.series[0].graphicalProperties.line.solidFill = "A77B18"
    ch.series[0].graphicalProperties.line.width = 28000
    ch.y_axis.title, ch.x_axis.title = "R", "Trade"
    ch.y_axis.delete = ch.x_axis.delete = False
    ch.x_axis.tickLblPos = "low"
    ch.display_blanks = "gap"
    ws.add_chart(ch, "A18")

    # ---------------- portfolio
    ws = sheet(wb, "Portfolio", "Portfolio Rebalancer · 20 / 20 / 60", "Enter what each bucket is worth today", [26, 14, 18, 18, 22])
    header(ws, 4, 1, ["Bucket", "Target %", "Current value", "Target value", "Add (+) / trim (-)"])
    for r, (a, t, v) in enumerate((("Short term (2-10 days)", .2, 2600), ("Mid term (1-3 months)", .2, 1900), ("Long term (1-2 years)", .6, 5500)), 5):
        label(ws, f"A{r}", a, True)
        inp(ws, f"B{r}", t, "0%")
        inp(ws, f"C{r}", v, USD)
        out(ws, f"D{r}", f"=$C$8*B{r}", USD)
        out(ws, f"E{r}", f"=D{r}-C{r}", USD)
    label(ws, "A8", "Total", True)
    out(ws, "B8", "=SUM(B5:B7)", "0%")
    out(ws, "C8", "=SUM(C5:C7)", USD, True)
    out(ws, "D8", "=SUM(D5:D7)", USD)
    out(ws, "A10", '=IF(ROUND(B8,4)<>1,"Target percentages must total 100%","Targets total 100%")')

    # ---------------- profit planner
    ws = sheet(wb, "Profit Planner", "Free-Roll & Profit Split", "The course rules for protecting and compounding gains", [40, 20])
    label(ws, "A4", "Initial investment", True); inp(ws, "B4", 1000, USD)
    label(ws, "A5", "Current value", True); inp(ws, "B5", 2000, USD)
    label(ws, "A6", "Multiple"); out(ws, "B6", "=IF(B4>0,B5/B4,0)", '0.00"×"')
    label(ws, "A7", "Free-roll action"); out(ws, "B7", '=IF(B6>=2,"Withdraw initial","Not at 2× yet")')
    label(ws, "A8", "Left in the market after withdrawing"); out(ws, "B8", "=IF(B6>=2,B5-B4,B5)", USD)
    label(ws, "A10", "Profit from a short-term trade", True); inp(ws, "B10", 20, USD)
    label(ws, "A11", "Half: buy long-term coins"); out(ws, "B11", "=B10/2", USD)
    label(ws, "A12", "Half: withdraw or trade"); out(ws, "B12", "=B10/2", USD)
    label(ws, "A14", "Banked profit from last trade", True); inp(ws, "B14", 200, USD)
    label(ws, "A15", "Re-entry size (course: about the profit)"); out(ws, "B15", "=B14", USD)
    label(ws, "A16", "Result if re-entry loses 30%"); out(ws, "B16", "=B14-0.3*B15", USD)

    for w in wb.worksheets:
        w.page_setup.orientation = "landscape" if w.title == "Journal" else "portrait"
        w.page_setup.paperSize = 9
    wb.save(OUT)
    print("saved", OUT.name)


if __name__ == "__main__":
    build()
