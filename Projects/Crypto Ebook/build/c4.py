"""Pro Vault (new premium material) and back matter."""
from kit import *
from charts import *
from coins import medallion

SCORE = [("Higher-time-frame trend agrees (BTC 12H/1D, support band)", 20, "M3, M9"),
         ("Price is at a marked HTF demand or supply zone", 20, "M4"),
         ("Trend line, level map or chart pattern confirms", 15, "M5, M7"),
         ("RSI at the right extreme, or a confirmed divergence", 15, "M3"),
         ("Volume and QQE momentum support the trigger", 10, "M3, M7"),
         ("Bollinger location supports the trade", 10, "M8"),
         ("Context is not against it: dominance, macro, sentiment, funding, calendar", 10, "M6, M9, M10")]


def streak_prob(win, n, k):
    """Probability of at least one run of k consecutive losses in n independent trades."""
    q = 1 - win
    state = [1.0] + [0.0] * (k - 1)
    hit = 0.0
    for _ in range(n):
        new = [0.0] * k
        for j, pr in enumerate(state):
            new[0] += pr * win
            if j + 1 == k:
                hit += pr * q
            else:
                new[j + 1] += pr * q
        state = new
    return hit


def pro_vault():
    mod = "Pro Vault · Risk & Signals"
    opener("PV", "Premium edition exclusive", "The Pro<br>Vault", "Everything above finds trades. This section keeps you in the game long enough for them to matter.",
           ["Position sizing mathematics", "Drawdown, losing streaks and expectancy", "The 100-point SK signal scorecard", "Signal cards, worked examples and signal-group red flags",
            "Daily routine, 30-day plan and journal"], '"Protect the downside; the upside takes care of its turn."', mod, "Pro Vault · Risk, Signals & Routine", 133)

    page(head("P1 · Position sizing", "The formula that saves accounts") +
         lead("You do not choose a position size. Your stop distance chooses it for you.") +
         eq("Position size = (Account × Risk %) ÷ Stop distance %", "$5,000 account · 1% risk = $50 · stop 8% away → $50 ÷ 0.08 = $625 position") +
         table(["Stop distance", "Position for $50 risk", "Margin needed at 3×"], [["2%", "$2,500", "$833"], ["4%", "$1,250", "$417"], ["8%", "$625", "$208"], ["15%", "$333", "$111"], ["25%", "$200", "$67"]], mono=(0, 1, 2), cls="tight") +
         rule("Leverage does not change the risk formula", "Leverage changes how much margin the exchange locks. Your loss at the stop depends on position size and stop distance. Using leverage to take a <b>bigger position</b> is what multiplies risk.") +
         h2("What your risk per trade does after 8 straight losses") +
         table(["Risk per trade", "Account lost", "Gain needed to recover"], [[f"{r}%", f"-{(1 - (1 - r / 100) ** 8) * 100:.1f}%", f"+{(1 / (1 - r / 100) ** 8 - 1) * 100:.1f}%"] for r in (0.5, 1, 2, 5, 10)], mono=(0, 1, 2), cls="tight") +
         ok("Premium default", "Beginners: <b>0.5% to 1%</b> of account per trade. Total open risk across all trades: no more than <b>5%</b>."))

    page(head("P2 · The asymmetry of loss", "Drawdown and recovery") +
         fig(hbars([("Lose 10%", 11.1, "+11%", "to get back"), ("Lose 20%", 25, "+25%", ""), ("Lose 30%", 42.9, "+43%", ""), ("Lose 50%", 100, "+100%", ""), ("Lose 70%", 233, "+233%", ""), ("Lose 90%", 900, "+900%", "")],
                   color=GOLD, row=38, label_w=130), "<b>Gain required to break even</b> = loss ÷ (1 − loss).") +
         h2("Losing streaks are normal") +
         table(["Win rate", "5 losses in a row", "7 losses in a row", "10 losses in a row"],
               [[f"{int(w * 100)}%"] + [f"{streak_prob(w, 100, k) * 100:.0f}%" if streak_prob(w, 100, k) >= .01 else "&lt;1%" for k in (5, 7, 10)] for w in (.4, .5, .6, .7)],
               mono=(0, 1, 2, 3)) +
         p("Chance of meeting at least one such streak within <b>100 trades</b>, assuming independent results. A good system with a 50% win rate will very likely hand you five losses in a row. Your size must be able to absorb it.") +
         dark("The survival rule", "Size for the streak you <b>will</b> see, not for the trade you hope to win."))

    rows = []
    for w in (30, 40, 50, 60, 70):
        cells = [f"{w}%"]
        for rr in (1, 1.5, 2, 3):
            e = w / 100 * rr - (1 - w / 100)
            col = UP if e >= .5 else UP if e > .05 else MUTED if e >= -.05 else DOWN
            cells.append(f"<b style='color:{col}'>{e:+.2f} R</b>")
        rows.append(cells)
    page(head("P3 · Expectancy", "The only success rate that pays") +
         lead("A 70% win rate can lose money. A 40% win rate can make it. Expectancy tells you which you have.") +
         eq("Expectancy (R) = Win% × Average win (R) − Loss% × Average loss (R)", "1 R = the amount you planned to lose on the trade") +
         table(["Win rate", "Reward 1 : 1", "1.5 : 1", "2 : 1", "3 : 1"], rows, mono=(0, 1, 2, 3, 4)) +
         p("Assumes every loss is exactly −1 R and fees are ignored. Subtract fees and slippage from your own figure; on short time frames they are large.") +
         h2("Measure it from your journal") +
         table(["Metric", "How", "Healthy sign"], [["Win rate", "wins ÷ all trades", "Stable across samples"], ["Average win / loss", "in R, not dollars", "Wins larger than losses"],
                                                   ["Expectancy", "mean R per trade", "Above 0 after costs"], ["Profit factor", "gross profit ÷ gross loss", "Above 1.3"],
                                                   ["Maximum drawdown", "peak-to-trough equity", "Within your tolerance"]]) +
         rule("Sample size", "30 trades gives a first hint. 100 or more starts to mean something. The Excel toolkit calculates every metric above automatically."))

    page(head("P4 · Signals", "The 100-point SK signal scorecard") +
         lead("A signal is not a message in a group. It is a checklist that has passed.") +
         table(["Condition", "Points", "Module"], [[a, str(b), c] for a, b, c in SCORE] + [["<b>Total</b>", "<b>100</b>", ""]], mono=(1,)) +
         stats(("0-59", "<b class='dn'>No trade.</b> Log it and watch."), ("60-74", "<b class='gd'>Half size.</b> Take profit sooner."), ("75-100", "<b class='up'>Full planned risk.</b> Never more.")) +
         h2("Hard vetoes: any one cancels the signal") +
         checklist("No invalidation price defined", "First target pays less than 1.5 times the risk", "Daily loss limit already reached",
                   "The reason for entry is FOMO or revenge", "A major scheduled event lands inside the trade window", "I cannot explain the trade in two sentences") +
         ok("Honest note", "The point weights are a decision framework designed for this edition. They are <b>not backtested</b> and do not predict win probability. Log your scores and let your own data adjust them."))

    page(head("P5 · The signal card", "Write it before you trade it") +
         table(["Field", "Your entry"], [["Date and time", ""], ["Pair and market (spot / futures)", ""], ["Direction and time frames", ""], ["Entry 1 (20%)", ""], ["Entry 2 (20%)", ""],
                                         ["Entry 3 (60%)", ""], ["Average price if all fill", ""], ["Invalidation / stop", ""], ["Target 1 and size to close", ""], ["Target 2 and size to close", ""],
                                         ["Account risk % and total position", ""], ["Reward to risk at target 1", ""], ["Scorecard total", ""], ["Reason in two sentences", ""], ["Result in R and lesson", ""]],
               widths=["70mm", ""]) +
         rule("Management plan (premium default)", ul("At target 1 close half and move the stop to the average price.", "Trail the rest under higher lows (longs) or above lower highs (shorts).",
                                                      "Cancel unfilled orders once the target or invalidation is reached.")))

    page(head("P6 · Worked examples", "Three signal cards, filled in") +
         ok("Hypothetical", "Invented coins and prices, for arithmetic practice only. These are not live signals and have no performance history.") +
         h2("A · Spot long at demand") +
         table(["Entries 20/20/60", "Avg", "Stop", "Targets", "Position ($1,000, 1%)", "Score"], [["2.00 · 1.92 · 1.84", "1.886", "1.76 (-6.7%)", "2.15 (2.1R) · 2.40 (4.1R)", "$150 → $30 · $30 · $90", "<b class='up'>80</b>"]], cls="tight") +
         p("12H structure making higher lows, price returns to a twice-tested demand zone, RSI at 28, falling wedge under way, BTC above its weekly support band. <b>Verdict: full planned risk.</b>") +
         h2("B · Futures short at supply") +
         table(["Entries 20/20/60", "Avg", "Stop", "Targets", "Position ($1,000, 1%)", "Score"], [["100 · 103 · 107", "104.72", "110 (+5.0%)", "96 (1.7R) · 92 (2.4R)", "$198 → $40 · $40 · $119", "<b class='gd'>65</b>"]], cls="tight") +
         p("Third test of supply with bearish divergence, but the higher-time-frame trend is still upward. <b>Verdict: half size</b> (risk $5, position about $99) and quick profit at target one.") +
         h2("C · The trade you do not take") +
         table(["Condition", "Result", "Points"], [["HTF trend", "Down", "0"], ["At a zone", "Middle of range", "0"], ["Pattern", "None", "0"], ["RSI", "34, not an extreme", "0"],
                                                   ["Volume / QQE", "One strong green candle", "10"], ["Bollinger", "Mid band", "0"], ["Context", "Social media hype only", "0"]], mono=(2,), cls="tight") +
         dark("Score 10 · no trade", "This is what most FOMO entries look like when written down. <b>Skipping it is a winning decision.</b>"))

    page(head("P7 · Protect yourself", "How to judge a paid signal group") +
         lead("Many people lose more to signal sellers than to the market. Ask for proof the way an auditor would.") +
         table(["Red flag", "What a credible source does instead"], [
             ["Guaranteed returns or \"99% accuracy\"", "States risk and publishes losing trades"], ["Only screenshots of winners", "Full time-stamped history, including stops"],
             ["No stop-loss on the signal", "Every signal has entry, invalidation and targets"], ["Pressure to use high leverage", "Gives risk per trade, not just leverage"],
             ["Low-cap coin called just before a spike", "Avoids thin markets; discloses holdings"], ["Asks to manage your funds or for keys", "Never touches your money or credentials"],
             ["Payment to personal wallets with no terms", "Clear terms, refund policy, identifiable business"]]) +
         warn("pump and dump", "If a group coordinates buying of a small coin, late members are the exit liquidity. Such schemes are illegal in many places.") +
         h2("Audit any signal yourself") +
         steps(("Record it when it arrives", "Time, price, entry, stop, target. No edits later."), ("Follow 50 signals on paper", "Include fees and realistic fill prices."),
               ("Compute expectancy", "If it is not clearly positive, stop paying."), ("Score it", "Run each one through your own 100-point card.")))

    page(head("P8 · The operating routine", "Daily, weekly, monthly") +
         h2("Daily · 20 minutes") +
         checklist("BTC 1D and 12H structure", "BTC.D and DXY direction", "Fear &amp; Greed value logged", "Coinglass: long/short, OI change, funding",
                   "Alerts set at marked levels", "Daily goal and daily loss limit written") +
         h2("Weekly · 60 minutes") +
         checklist("BTC weekly versus the Bull Market Support Band", "Redraw HTF levels and trend lines", "CoinMarketCal: next two weeks", "Review every trade: score, result in R, rule breaks", "NDX and SPX trend")  +
         h2("Monthly · 90 minutes") +
         checklist("Rebalance S / M / L portfolios toward 20 / 20 / 60", "Move planned profits to long-term holdings or the bank", "Update expectancy and drawdown", "Re-test the thesis of every long-term coin"))

    page(tall(head("P9 · Execution", "Your 30-day mastery plan") +
         table(["Days", "Focus", "Deliverable"], [
             ["1-3", "Psychology and rules", "One-page trading constitution"], ["4-6", "Cycles and risk rules", "Cycle assessment with reasons"],
             ["7-9", "Structure, RSI, divergences", "20 charts marked HH/HL or LH/LL"], ["10-12", "Supply, demand, flips, FVG", "10 zone maps"],
             ["13-15", "Trend lines and quarters", "5 complete level maps"], ["16-17", "Dominance and macro", "Weekly macro sheet"],
             ["18-20", "Patterns and volume", "Pattern scrapbook: 30 examples"], ["21-22", "DCA, bands, portfolio", "Portfolio split written"],
             ["23-24", "Averages, sentiment, websites", "Morning routine running"], ["25-26", "Scorecard and sizing", "10 signal cards scored"],
             ["27-29", "Paper trading", "Minimum 10 logged trades"], ["30", "Review", "Statistics, mistakes, next month's one change"]], mono=(0,)) +
         warn("thirty days teaches the method", "It does not make you profitable. Stay on paper until the Module 2 pass mark is met, then start with the smallest size your exchange allows."), "My start date and commitments"))

    page(head("P10 · Journal", "The page you will be glad you kept") +
         table(["#", "Pair", "L/S", "Score", "Entry", "Stop", "Exit", "R", "Rule broken?"], [[str(i), "", "", "", "", "", "", "", ""] for i in range(1, 17)], mono=(0,), widths=["8mm", "24mm", "11mm", "14mm", "19mm", "19mm", "19mm", "12mm", ""]) +
         h2("Review questions") +
         checklist("Which setup produced the most R?", "Which mistake cost the most R?", "Did I respect every stop?", "What one thing changes next week?"))


GLOSS = [("Accumulation", "A sideways phase in which positions are built, typically before a major advance."), ("Altcoin", "Any crypto asset other than Bitcoin."),
         ("ATH", "All-time high."), ("Bear market", "A prolonged phase of falling prices."), ("Bollinger Bands", "A moving average with bands set a number of standard deviations above and below."),
         ("Break-out", "A close beyond a level that previously contained price."), ("BTC.D", "Bitcoin's share of total crypto market capitalisation."), ("Bull market", "A prolonged phase of rising prices."),
         ("Confluence", "Several reasons pointing to the same price area."), ("CME gap", "An untraded area on CME futures charts left by the former weekend closure."),
         ("DCA", "Dollar cost averaging: buying in parts."), ("DEX", "Decentralised exchange."), ("Divergence", "Price and an oscillator moving in opposite ways."),
         ("DXY", "US Dollar Index against six major currencies."), ("EMA / SMA", "Exponential and simple moving averages."), ("Expectancy", "Average result per trade, measured in R."),
         ("Fair value gap", "Price area skipped quickly by a large candle."), ("FOMO", "Fear of missing out."), ("Funding rate", "Periodic payment between longs and shorts on perpetual futures."),
         ("Halving", "The 50% cut in Bitcoin's block reward every 210,000 blocks."), ("HH / HL", "Higher high / higher low."), ("HTF / LTF", "Higher / lower time frame."),
         ("Invalidation", "The price that proves the trade idea wrong."), ("Leverage", "Borrowed exposure that magnifies gains and losses."), ("LH / LL", "Lower high / lower low."),
         ("Liquidation", "Forced closure of a leveraged position when margin is exhausted."), ("Long / Short", "A position that gains when price rises / falls."), ("Market cap", "Price multiplied by circulating supply."),
         ("Neckline", "The level that completes a double top or bottom."), ("Open interest", "Number of derivative contracts currently open."), ("OBZ / OSZ", "RSI overbought (above 70) / oversold (below 30) zone."),
         ("Paper trading", "Practising with simulated money."), ("PSYOP", "Messaging designed to steer crowd behaviour."), ("QQE MOD", "A momentum histogram derived from a smoothed RSI."),
         ("R", "The unit of planned risk on a trade."), ("Re-test", "Price returning to a broken level."), ("ROE", "Return on the margin committed."), ("RSI", "Relative Strength Index."),
         ("Slippage", "Difference between expected and actual fill price."), ("Spot", "Buying and owning the asset itself."), ("S/R flip", "Resistance becoming support, or the reverse."),
         ("Stop-loss", "An order that exits at your invalidation."), ("Whale", "A holder large enough to move a market."), ("Wick", "The thin line showing a candle's extreme prices.")]


def mini(way, seed, title, trig, color):
    c = candles(synth(way, .9, seed, wick=.6), h=250, w=360, tag="")
    return f'<div class="fig" style="margin:0">{c}<div class="cap"><b style="color:{color}">{title}</b><br>{trig}</div></div>'


def back():
    CUR[0] = "Field Manual"
    page(head("Cheat sheet 1", "Six patterns at a glance") +
         '<div class="g2" style="gap:3.2mm">' +
         mini([(0, 130), (9, 101), (16, 117), (24, 101), (32, 119), (42, 137)], 71, "Double bottom ▲", "Neckline break, buy the re-test", UP) +
         mini([(0, 98), (9, 133), (16, 117), (24, 134), (32, 115), (42, 96)], 77, "Double top ▼", "Neckline break, exit or short re-test", DOWN) +
         mini([(0, 136), (6, 112), (12, 124), (18, 106), (24, 114), (30, 103), (35, 108), (42, 134)], 73, "Falling wedge ▲", "Close above upper line", UP) +
         mini([(0, 96), (6, 118), (12, 106), (18, 126), (24, 117), (30, 132), (35, 127), (42, 98)], 79, "Rising wedge ▼", "Close below lower line", DOWN) +
         mini([(0, 138), (5, 108), (12, 100), (20, 98), (27, 100), (33, 109), (42, 132)], 75, "Round bottom ▲", "Reclaim the base top", UP) +
         mini([(0, 94), (7, 116), (15, 129), (22, 132), (29, 127), (35, 114), (42, 92)], 81, "Rounded top ▼", "Break of the arc base", DOWN) +
         "</div>")

    page(head("Cheat sheet 2", "Indicator rules on one page") +
         table(["Tool", "Bullish", "Bearish", "Time frame"], [
             ["Structure", "HH and HL", "LH and LL", "HTF first"], ["RSI", "Below 30: buy zone, in parts", "Above 70: profit / short zone", "HTF preferred"],
             ["Divergence", "Price LL, RSI higher low", "Price HH, RSI lower high", "Any; HTF stronger"], ["QQE MOD", "Green building", "Red building / green fading", "Entry frame"],
             ["Volume", "Sustained on advance", "Spike with no follow-through", "Entry frame"], ["Bollinger", "Lower band + oversold", "Upper band + overbought", "Any"],
             ["Support band", "Weekly hold above", "Weekly close below", "1W · BTC"], ["EMA Ribbon", "Price above", "Price below", "HTF preferred"],
             ["Fear &amp; Greed", "Extreme fear: research buys", "Extreme greed: take profit", "Daily"], ["BTC.D", "Falling with BTC firm: alts", "Rising with BTC weak", "1D / 1W"],
             ["DXY", "Falling", "Rising", "1D / 1W"], ["Funding", "Negative at demand", "Very positive at supply", "8H"]], cls="tight") +
         h2("Scalping card") +
         table(["", "E1 · 20%", "E2 · 20%", "E3 · 60%", "Profit"], [["<b class='up'>Long</b>", "RSI 30", "RSI 24", "RSI 16-18", "5-15%"], ["<b class='dn'>Short</b>", "RSI 70", "RSI 80", "RSI 92-95", "5-15%"]], mono=(1, 2, 3, 4)) +
         co("warn", "Always", "Stop with the first order · leverage low · 12H bias checked · daily loss limit respected."))

    page(head("Cheat sheet 3", "The pre-trade checklist") +
         lead("Print it. Tick it. No tick, no trade.") +
         h3("Context") + checklist("Cycle phase identified", "BTC weekly support band checked", "BTC.D, DXY and stock indices reviewed", "No major event inside my window") +
         h3("Location") + checklist("HTF zones and levels marked", "Trend line with three touches, or none drawn", "Price is at a level, not in the middle") +
         h3("Trigger") + checklist("Pattern, RSI or divergence condition present", "Candle close and volume confirm", "Scorecard 60 or higher") +
         h3("Risk") + checklist("Invalidation price written", "Position sized from the formula", "Reward to risk at least 1.5 : 1", "Total open risk within 5%", "Stop order ready") +
         h3("Self") + checklist("Calm, rested, not chasing, not recovering a loss"))

    g = GLOSS
    page(head("Reference", "Glossary · A to H") + '<div class="gloss">' + "".join(f"<div><b>{a}</b><span>{b}</span></div>" for a, b in g[:22]) + "</div>")
    page(head("Reference", "Glossary · I to W") + '<div class="gloss">' + "".join(f"<div><b>{a}</b><span>{b}</span></div>" for a, b in g[22:]) + "</div>")

    def block(items):
        return "".join(f'<div style="break-inside:avoid;margin-bottom:3.4mm"><div class="kicker" style="margin-bottom:1mm">{t}</div>' +
                       "".join(f'<div style="display:flex;gap:2.5mm;font-size:8.6pt;line-height:1.4;color:var(--ink2)"><b style="font-family:JBM;color:var(--ink)">{i + 1}</b><span>{a}</span></div>' for i, a in enumerate(ans)) +
                       "</div>" for t, ans in items)
    page(head("Answer key", "Checkpoint answers") + '<div style="columns:2;column-gap:7mm">' + block(ANSWERS) + "</div>", "Answer Key", toc="Answer key", level=2)

    page(head("Your bonus vault", "Five gifts that ship with this book") +
         steps(("SK Trading Toolkit · Excel", "Position sizer, 3-entry planner (long and short), signal scorecard, 200-row trade journal with automatic statistics, portfolio rebalancer, free-roll and profit-split planner."),
               ("SK Command Center · HTML app", "Open in any browser, works offline: calculators, scorecard, checklist and a quick quiz."),
               ("SK Field Manual · printable PDF", "The cheat sheets, signal card, journal and routines from this book."),
               ("SK 3-Entry Helper · Pine Script", "Optional TradingView indicator marking RSI and Bollinger conditions from Module 11. A study aid, not an auto-trader."),
               ("SK Print Edition · light PDF", "The whole book again on a white background, made for printing and note-taking.")) +
         h2("Where to go next") +
         p("Finish the 30-day plan, then repeat the modules where your journal shows the most mistakes. Your data is now the best teacher you have.") +
         dark("Final word", "Markets will offer a thousand more trades. You only need to be solvent, calm and prepared when the good ones arrive.<br><br><b>— SK Holdings</b>"),
         "Bonus Vault", toc="Your bonus vault", level=1)

    page(head("Important", "Risk disclosure and terms") +
         p("<b>Educational content only.</b> Nothing in this book or its companion files is an offer, solicitation or recommendation to buy or sell any asset, and none of it is tailored to your circumstances.",
           "<b>No performance claim.</b> SK Holdings makes no representation that any reader will achieve profits or avoid losses. Charts marked illustrative, calculators and worked examples use hypothetical inputs. The scorecard and premium additions have not been backtested.",
           "<b>High risk.</b> Crypto assets can lose most or all of their value. Leveraged derivatives can result in rapid liquidation. Exchanges and protocols can fail, freeze withdrawals or be hacked.",
           "<b>Data.</b> Historical figures are approximate, differ between providers and were compiled for the December 2026 edition. Third-party tools, indicators, fees and rules change; verify them before use.",
           "<b>Law and tax.</b> Crypto trading and derivatives are restricted or prohibited in some jurisdictions. You are responsible for complying with local law and for any tax due.",
           "<b>Licence.</b> One purchase licenses one reader. Redistribution, resale and public posting of the book or toolkit are not permitted.") +
         h2("Sources for updated facts") +
         ul("CME Group press releases on 24/7 cryptocurrency futures and options trading (2025-2026).", "CoinGecko and CoinMarketCap historical price data for halving-date, cycle-peak and 2026 figures.",
            "Bitcoin protocol schedule for halving rewards and the 21 million supply cap."),
         "Risk Disclosure")

    page('<div style="height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center">'
         '<div class="bk-coins">' + medallion("ETH", "s") + medallion("BTC", "l") + medallion("BNB", "s") + '</div>'
         '<div class="kicker" style="color:var(--goldL)">SK Holdings</div><h1 style="font-size:34pt;color:#fff;margin-top:4mm">Trade the plan.<br>Protect the capital.</h1>'
         '<p class="lead" style="color:#AEB4C4;margin-top:6mm">Advanced Crypto Trading · Premium Edition 2026</p></div>', kind="dark", chrome=False)
