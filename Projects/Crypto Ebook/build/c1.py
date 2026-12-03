"""Front matter, Modules 1-3."""
from kit import *
from charts import *
from coins import medallion


def front():
    cover_c = candles(synth([(0, 20), (10, 34), (17, 28), (30, 58), (38, 47), (52, 86), (58, 76), (66, 98)], 2.4, 11),
                      h=330, tag="")
    cover_c = cover_c.replace(f'fill="{PAPER}"', 'fill="none"').replace(f'stroke="{GRID}"', 'stroke="#1E2229"')
    cover_c = cover_c.replace(f'fill="{MUTED}"', 'fill="none"')
    coins = (medallion("BTC", "k k1") + medallion("ETH", "k k2") + medallion("BNB", "k k3") + medallion("SOL", "k k4") +
             medallion("LTC", "k k5") + medallion("DOGE", "k k6"))
    cover = f'''<div class="cover"><div class="cv-frame"></div>
<div class="cv-chart">{cover_c}</div><div class="cv-glow"></div>{coins}
<div class="cv-top"><span>SK HOLDINGS</span><span>PREMIUM EDITION · 2026</span></div>
<div class="cv-title"><div class="cv-k">The complete market-cycle playbook</div>
<h1>ADVANCED<br>CRYPTO<br><em>Trading</em></h1>
<div class="cv-sub">Cycles · Market structure · Supply &amp; demand · Patterns · Portfolio · Scalping · Risk mathematics</div></div>
<div class="cv-band"><div><b>11</b>modules</div><div><b>90+</b>charts &amp; real screenshots</div><div><b>5</b>bonus gifts</div><div><b>1</b>complete system</div></div>
</div>'''
    page(cover, kind="dark", chrome=False)

    page(f'''<div style="height:100%;display:flex;flex-direction:column;justify-content:space-between">
<div><div class="kicker">SK Holdings presents</div><h1 style="font-size:30pt">Advanced Crypto Trading</h1>
<p class="lead">The complete market-cycle playbook: from trader psychology to a rules-based scalping system.</p>
<p>Premium Edition, revised and expanded, December 2026. Built from the original SK Holdings research course, with every original chart study preserved, new vector diagrams, corrected facts, a risk-mathematics section and a companion toolkit.</p></div>
<div>{warn("please read", "This book is education, not financial, investment, legal or tax advice. No strategy, indicator, pattern or example in it guarantees profit. Crypto assets are highly volatile; you can lose all of your money, and with leverage you can lose it very quickly. Examples marked <b>illustrative</b> or <b>hypothetical</b> use invented data to teach a concept and are not records of real trades or signals. Past market behaviour does not predict future results. Check the laws on crypto trading and derivatives where you live, and speak to a licensed adviser before risking money you cannot afford to lose.")}
<p style="font-size:8.4pt;color:var(--muted)">© 2026 SK Holdings. All rights reserved. No part of this publication may be copied, resold or redistributed without written permission. TradingView, Binance, Bybit, Coinglass, CoinMarketCal, DEX Screener, alternative.me, CME Group and other names are trademarks of their owners; SK Holdings is not affiliated with or endorsed by them. Chart screenshots come from the original research and show third-party platforms for study purposes.</p></div></div>''')

    page(head("Read this first", "How to use this book") +
         lead("Trading is not about finding one magic indicator. It is about stacking evidence, sizing risk and repeating a process you can measure.") +
         p("Work through the modules in order. Each one ends with a checkpoint; do not move on until you can tick every line. Then spend at least two weeks paper trading before real money touches the strategy.") +
         h2("The visual language") +
         table(["Label", "What it means"], [
             ["<b>Gold box</b>", "A core rule from the SK Holdings method."],
             ["<b style='color:var(--blue)'>Pro upgrade</b>", "Added in this premium edition: a filter, a formula or a refinement that makes the core rule safer."],
             ["<b style='color:var(--down)'>Risk warning</b>", "Where traders usually lose money. Never skip these."],
             ["<b style='color:var(--up)'>Fact check</b>", "A point updated or corrected since the original course notes."],
             ["<b>Research desk</b>", "A real chart screenshot from the original research."],
             ["<b>Illustrative</b>", "A diagram built from invented data to make one idea unmistakable."]], widths=["38mm", ""]) +
         h2("Your companion toolkit") +
         ul("<b>SK Trading Toolkit (Excel)</b>: position sizer, 3-entry planner, signal scorecard, trade journal with live statistics, portfolio rebalancer.",
            "<b>SK Command Center (HTML app)</b>: the calculators and scorecard in one offline page for phone or desktop.",
            "<b>Printable Field Manual (PDF)</b>: cheat sheets and checklists to keep beside your screen.",
            "<b>SK 3-Entry Helper (Pine Script)</b>: an optional TradingView indicator that marks the conditions taught in Module 11."))

    page("__TOC1__", "Contents")
    page("__TOC2__", "Contents")

    page(head("The big picture", "Your trading system on one page") +
         lead("Every module is one gear. A trade is only valid when the gears turn in the same direction.") +
         flow(("Cycle", "Module 2"), ("Structure", "Module 3"), ("Zones", "Module 4"), ("Levels", "Module 5")) +
         flow(("Context", "Modules 6, 9, 10"), ("Pattern", "Module 7"), ("Entry", "Modules 8, 11"), ("Risk &amp; review", "Pro Vault")) +
         h2("The top-down routine") +
         steps(("Where are we in the cycle?", "Accumulation, bull or bear. This decides how aggressive you may be."),
               ("What is the higher time frame doing?", "Read 1W, 1D and 12H before you open any lower time frame."),
               ("Where are the levels?", "Mark demand, supply, trend lines and the quarters of the range."),
               ("Does the wider market agree?", "BTC trend, BTC dominance, the dollar, stock indices, sentiment and derivatives."),
               ("Is there a trigger?", "A pattern, an RSI condition, volume that supports the move, a Bollinger location."),
               ("What is the plan if you are wrong?", "Invalidation price first, position size second, entry orders last.")) +
         dark("The one sentence to remember", "<b>Analysis finds the trade. Risk management decides whether you survive it.</b>"))


def m1():
    mod = "Module 01 · Psychology"
    opener("01", "Module one", "Psychology<br>of Trading", "The market is a crowd. Your first opponent is the part of you that wants to follow it.",
           ["Media reverse psychology: PSYOPS, manipulation and false hype", "The emotional cycle of a market",
            "Fear, greed, FOMO and emotional control", "Mindset, self-discipline and confidence"],
           '"Learn first, then enter the market."', mod, "Module 1 · Psychology of Trading", 3)

    page(head("1.1 · Media reverse psychology", "Never rent your opinion from a headline") +
         lead("News tells you what already moved the crowd. Often it arrives exactly when someone needs a crowd to sell to.") +
         rule("The three media rules", ul("<b>Do your own research.</b> Never believe the media completely.",
                                          "<b>Learn first, then enter the market.</b> Capital follows competence, not the other way round.",
                                          "<b>Beware of media PSYOPS, exchange manipulation and false social media.</b>")) +
         h2("How the narrative trap works") +
         table(["Stage", "What you see", "What may be happening", "Your response"], [
             ["Quiet base", "Little coverage, boredom", "Patient buyers accumulate", "Study, mark levels, plan entries"],
             ["Breakout", "First bullish headlines", "Early money is already in", "Enter only on your rules and re-tests"],
             ["Mania", "Celebrities, price targets everywhere", "Early money distributes to late money", "Take profit in parts"],
             ["Break", "\"It is only a dip\"", "Supply overwhelms demand", "Respect invalidation"],
             ["Despair", "\"Crypto is dead\"", "Forced sellers finish selling", "Rebuild the watchlist"]]) +
         pro("a 60-second headline filter", ul("Who benefits if I act on this right now?", "Is it a primary source (project, exchange, regulator) or a repost?",
                                               "Did price already move before the news?", "Does it change anything in my levels or invalidation? If not, ignore it.")) +
         warn("paid hype", "Guaranteed returns, countdown timers, \"only 10 spots\", screenshots of profits and requests to send funds or share a seed phrase are the signature of a scam. A real setup never needs urgency or your keys."))

    page(head("1.2 · Crowd behaviour", "The emotional cycle") +
         lead("Maximum risk feels like maximum opportunity, and the reverse. This is why the crowd buys high and sells low.") +
         fig(emotion_curve(), "<b>Read it backwards:</b> when you feel certain and euphoric, protect capital. When the market feels hopeless, start your research.") +
         g2(co("warn", "Greed sounds like", ul("\"It cannot go down from here.\"", "\"I will take profit a bit higher.\"", "\"One bigger position and I am set.\"")),
            co("ok", "Discipline sounds like", ul("\"My target is hit, I sell the planned part.\"", "\"No level, no trade.\"", "\"I missed it. There will be another.\""))) +
         h2("FOMO: the most expensive emotion") +
         p("<b>Fear of missing out</b> is buying because price is moving, not because your plan says so. The entry is late, the stop is far away and the size is usually too big, all at once.") +
         pro("the 3-question FOMO brake", "Before any market order after a big candle, answer in writing: <b>Where is my invalidation? What is my reward to risk from here? Would I take this if the last candle did not exist?</b> One weak answer means no trade."))

    page(head("1.3 · Emotional control (VVIP)", "Mindset, discipline and confidence") +
         lead("The original course marks emotional control as very, very important. A good method in uncontrolled hands still loses.") +
         table(["Emotion", "How it damages the account", "The rule that contains it"], [
             ["Fear", "Closing winners early, skipping valid setups", "Decide targets and size before entry"],
             ["Greed", "Moving targets, oversizing, leverage creep", "Scale out at planned levels"],
             ["FOMO", "Chasing green candles", "Buy support or the re-test, never the spike"],
             ["Revenge", "Doubling size after a loss", "Daily loss limit, then close the platform"],
             ["Over-confidence", "Dropping the process after a streak", "Same risk per trade, win or lose"],
             ["Doubt", "Changing strategy every week", "Judge the system after 30+ logged trades"]]) +
         h2("Where confidence really comes from") +
         p("Confidence is not a feeling you talk yourself into. It is evidence: paper trades, a journal and a success rate you have measured on your own entries.") +
         steps(("Write your rules", "What you trade, when, how much you risk and when you stop."),
               ("Follow them for 30 trades", "No edits in the middle of a sample."),
               ("Review the numbers", "Keep what the data supports. Change one thing at a time.")) +
         dark("Trader's oath", "I will not chase. I will not average a trade that has hit its invalidation. I will stop when my day is done. <b>I protect capital first.</b>"))

    quiz_page(mod, "Psychology",
              ["I can name the five stages of the narrative trap.", "I have a written daily loss limit.",
               "I have a rule for what I do after a loss.", "I know which emotion costs me the most."],
              [("Name the three media rules.", "Do your own research and never fully believe the media; learn before entering; beware PSYOPS, exchange manipulation and false social media."),
               ("At which emotional stage is risk highest?", "Euphoria."),
               ("What is the response to FOMO after a big candle?", "Define invalidation, reward-to-risk and re-check the setup; wait for support or a re-test."),
               ("Where does real confidence come from?", "Logged evidence: paper trades, a journal and a measured success rate.")],
              rule("Journal prompt", "Describe the last decision you made with money because of excitement or fear. What rule would have stopped it?"))


def m2():
    mod = "Module 02 · Data Determines Everything"
    opener("02", "Module two · DDE", "Data Determines<br>Everything", "Crypto moves in cycles. Know the season before you choose the seed.",
           ["Bull and bear market cycles", "The Bitcoin halving and the roughly four-year rhythm", "Accumulation, expansion and decline",
            "Core risk rules: free-roll your capital, paper trade, set a daily goal"],
           '"First read the cycle, then read the candle."', mod, "Module 2 · Data Determines Everything", 9)

    rewards = columns([("Genesis 2009", 50, "50", AXIS), ("Nov 2012", 25, "25"), ("Jul 2016", 12.5, "12.5"),
                       ("May 2020", 6.25, "6.25"), ("Apr 2024", 3.125, "3.125"), ("~2028", 1.5625, "1.5625", DIMGOLD)],
                      h=232, title_y="BLOCK REWARD, BTC PER BLOCK")
    page(head("2.1 · The engine", "Cycles and the Bitcoin halving") +
         lead("The crypto market has historically worked in cycles of about four years, anchored to one scheduled event: the halving.") +
         g2(co("ok", "Bull market cycle", "The phase where coin prices climb far and fast."),
            co("warn", "Bear market cycle", "The phase where coin prices fall and stay depressed.")) +
         p("Roughly every four years (every 210,000 blocks) the reward paid to <b>Bitcoin miners</b> for securing the network is <b>cut by 50%</b>. New supply slows while demand is free to change. Historically, the major bull markets have followed.") +
         fig(rewards, "<b>Each halving cuts new Bitcoin issuance in half.</b> The 2028 date is an estimate; the exact day depends on block times.") +
         table(["Halving", "Date", "Reward after", "Approx. supply issued"], [
             ["1st", "28 November 2012", "25 BTC", "10.5 M"], ["2nd", "9 July 2016", "12.5 BTC", "15.75 M"],
             ["3rd", "11 May 2020", "6.25 BTC", "18.4 M"], ["4th", "19-20 April 2024", "3.125 BTC", "19.7 M"],
             ["5th", "around 2028", "1.5625 BTC", "20.3 M (projected)"]], mono=(2, 3), cls="tight") +
         ok("Fact check", "Bitcoin's maximum supply is <b>21 million</b> coins. Supply figures are rounded protocol-schedule values."))

    page(head("2.2 · Anatomy of a cycle", "Four phases, one rhythm") +
         fig(cycle_schematic(), "<b>Bull market:</b> usually about 1 to 1.5 years. <b>Bear market:</b> usually 1 to 2 years. Before each halving the market tends to move sideways: the <b>accumulation phase</b>.") +
         table(["Phase", "Behaviour", "Your job"], [
             ["Accumulation", "Sideways, low interest, wide frustration", "Build the long-term portfolio in parts"],
             ["Bull market", "Higher highs, rising participation", "Ride trends, scale out into strength"],
             ["Bear market", "Lower highs, failed bounces", "Preserve cash, trade small or not at all"],
             ["Reset", "Selling exhausts, ranges form", "Research, mark levels, prepare"]]) +
         h2("Reading the candles") +
         p("Each candle represents the time frame you select. On a weekly chart one candle is one week of open, high, low and close; on a monthly chart it is one month. The same history looks calm on one setting and chaotic on another, which is why the time frame is part of the analysis.") +
         pro("cycle context is not a timer", "Four completed halvings is a tiny sample. Spot ETFs, institutions and macro conditions can stretch, shrink or break the rhythm. Use the cycle to set your <b>aggression level</b>, and use price structure to confirm it."))

    page(head("2.3 · Seen on the chart", "Accumulation, then expansion") +
         shot("p002_0", "<b>Bitcoin accumulation phase before a halving:</b> sideways action while volume and momentum rebuild.", "150mm") +
         shot("p002_1", "<b>Bitcoin bull market after the halving</b> (weekly, Bitstamp): the range gives way to a sequence of expansion legs.", "150mm") +
         rule("What changes at the transition", ul("Price stops returning to the middle of the old range.", "Pullbacks hold above prior resistance.",
                                                   "Volume expands on advances and contracts on pullbacks.", "Higher time frame momentum stays positive.")))

    page(head("2.4 · The bear market", "What the way down looks like") +
         shot("p003_0", "<b>Bitcoin bearish market</b> (weekly, Bitstamp): lower highs under a ceiling, relief rallies that fail, then a long flat base.") +
         h2("The drawdown record") +
         fig(hbars([("2013 to 2015", 85, "-85%", "about $1,150 to $170"), ("2017 to 2018", 84, "-84%", "about $19,700 to $3,200"),
                    ("2021 to 2022", 77, "-77%", "about $69,000 to $15,500"), ("2025 to date", 56, "-56%", "about $126,200 to $55,100", DIMRED)],
                   color=DOWN, maxv=100, row=44), "<b>Peak-to-low falls in Bitcoin.</b> Approximate exchange prices. The latest bar runs to the 21 November 2026 low and may not be the final one.") +
         ok("Cycle snapshot · early December 2026", "After the April 2024 halving, Bitcoin set a record near <b>$126,200 on 6 October 2025</b>, about 18 months later. By 30 November 2026 it closed near <b>$59,500</b>. This fits the course's rhythm, but nobody can confirm a cycle low except in hindsight. Check live data before acting.") +
         warn("altcoins fall further", "If Bitcoin can lose three quarters of its value, many altcoins lose 90% or more, and some never recover."))

    page(head("2.5 · The return on a cycle", "Why timing the season matters") +
         lead("A classic study: buying around the first halving.") +
         p("Someone invests <b>$1,000</b> in Bitcoin around the halving of 28 November 2012, at about <b>$12</b> per coin. One year later the price is about <b>$1,150</b>.") +
         eq("$1,150 ÷ $12 ≈ 96×  &nbsp;·&nbsp;  $1,000 → about $96,000", "ROI = (final − initial) ÷ initial × 100 ≈ 9,500%") +
         ok("Fact check", "The original notes wrote this as \"105% ROI\". The division gives a <b>multiple of about 96 times</b>, which is roughly 9,500% ROI, before fees and taxes. It also assumes a near-perfect exit that very few people achieve.") +
         h2("Diminishing returns") +
         fig(columns([("2012 cycle", 94, "~94×"), ("2016 cycle", 30, "~30×"), ("2020 cycle", 7.9, "~7.9×"), ("2024 cycle", 2.0, "~2×", DIMGOLD)],
                     h=225, title_y="HALVING-DAY PRICE TO CYCLE PEAK, MULTIPLE"),
             "<b>Approximate:</b> $12 to $1,130 · $650 to $19,700 · $8,750 to $69,000 · about $64,000 to $126,200.") +
         rule("The course observation", "Bitcoin's return per cycle has been shrinking as each halving cuts rewards and the market grows. Many traders then look to <b>altcoins</b> for larger multiples.") +
         warn("bigger multiple, bigger hole", "A larger possible return in altcoins comes with larger drawdowns, thinner liquidity and a real chance of total loss."))

    page(tall(head("2.6 · Risk management", "Rule one: free-roll your capital") +
         lead("When your investment doubles, withdraw the initial amount. What remains in the market is profit.") +
         flow(("Invest $1,000", "your own money"), ("Value reaches $2,000", "2× achieved"), ("Withdraw $1,000", "back to your bank"), ("$1,000 stays", "house money")) +
         rule("Why it works", "Your original capital is now safe in the bank. The remaining position and its profits no longer threaten your savings, so you can hold through volatility with a clear head.") +
         h2("Rule two: do not start with futures") +
         p("Many people jump into futures trading the day they discover crypto. <b>Don't.</b> Learn the market first, then paper trade on Binance or Bybit test environments. Record every trade, spot or futures, and study your success rate.") +
         table(["Ready for real money when", "Minimum standard (premium edition)"], [
             ["Sample size", "At least 30 logged paper trades following one written system"],
             ["Expectancy", "Positive after estimated fees"],
             ["Discipline", "No broken stop-loss in the last 20 trades"],
             ["Drawdown", "Largest paper drawdown is one you could accept with real money"]]) +
         warn("leverage", "Futures add liquidation risk and funding costs. At 10× leverage, an adverse move of less than 10% can wipe out the margin on a position. Module 11 shows the full table."), "My free-roll plan"))

    page(head("2.7 · The daily rulebook", "Set the goal, then stop") +
         lead("Without a goal you keep taking trades until the market takes your day back.") +
         g2(co("", "Example plan", table(["Item", "Setting"], [["Portfolio", "$1,000"], ["Daily goal", "$10 to $15"], ["Market", "Spot or futures"]], cls="tight")),
            co("warn", "Reality check", "$10 to $15 a day is 1% to 1.5% daily. Compounded, that would be extraordinary. Treat it as a <b>ceiling that tells you to stop</b>, never as income you are owed.")) +
         flow(("Hit the goal", "stop and exit"), ("Want one more?", "profits only"), ("Made $20?", "risk $10 of it"), ("Worst case", "day still green")) +
         rule("Never use the initial investment after the goal", "If you made $20, use only $10 for the next trade. Even if it fails completely, you finish the day in profit.") +
         pro("add the mirror rule", "A profit target without a loss limit is half a rulebook. Set a <b>daily loss limit</b> (for example 2% of the account, or two losing trades). Hit it and the day is over.") +
         h2("Make rules, then stick to them") +
         checklist("My portfolio size for trading is: ______", "My daily goal is: ______ and I stop when I reach it", "My daily loss limit is: ______",
                   "My maximum number of trades per day is: ______"))

    quiz_page(mod, "Data Determines Everything",
              ["I can place the current market in a cycle phase and give two reasons.", "I know the four halving dates and rewards.",
               "I have a plan for withdrawing initial capital.", "I will paper trade before futures."],
              [("What happens at a halving?", "The block reward paid to miners is cut by 50%."),
               ("How long have bull and bear phases usually lasted?", "Bull about 1 to 1.5 years; bear about 1 to 2 years."),
               ("What is the phase before a halving usually called?", "Accumulation (sideways)."),
               ("Your $500 investment doubles. What do you do?", "Withdraw the $500 initial investment."),
               ("You hit your daily goal with $30 profit and want another trade. What may you use?", "Only part of the profit, for example $15.")])


def m3():
    mod = "Module 03 · Market Structure"
    opener("03", "Module three · Technical analysis, part 1", "Market<br>Structure", "Structure is the grammar of price. Learn it and every chart starts to read like a sentence.",
           ["Higher and lower time frames", "Bullish structure: higher highs, higher lows", "Bearish structure: lower highs, lower lows",
            "RSI, QQE MOD and divergences"], '"Higher time frame first. Always."', mod, "Module 3 · Market Structure", 21)

    page(head("3.1 · Foundations", "Time frames: HTF before LTF") +
         lead("There are two market structures: bullish, where prices rise, and bearish, where prices fall.") +
         ok("Don't confuse the two", "Bull and bear <b>market cycles</b> (Module 2) and bullish or bearish <b>market structure</b> share an idea, but structure exists on every time frame, even inside the opposite cycle.") +
         p("Set BTC on TradingView to 12H and each candle shows 12 hours. Select 1H and each candle shows one hour.") +
         table(["Group", "Time frames", "Used for"], [
             ["<b>HTF</b> · higher time frame", "12H, 1D, 1W", "Direction, major levels, trend lines"],
             ["<b>LTF</b> · lower time frame", "15m, 30m, 1H, 4H", "Entry refinement, short-term structure"],
             ["<b>Execution</b> (Module 11)", "1m", "Scalping only, with HTF permission"]]) +
         rule("The order never changes", "<b>Always watch the higher time frame first, the lower time frame second.</b> A higher time frame signal carries more weight than a lower one.") +
         flow(("1W / 1D", "trend and bias"), ("12H", "levels and trend line"), ("4H", "zones"), ("1H / 15m", "entry")) +
         pro("conflict rule", "If HTF and LTF disagree, you are trading a pullback, not a trend. Either cut size and targets, or wait until the lower frame turns back in the direction of the higher one."))

    bull = candles(synth([(0, 100), (9, 116), (15, 108), (26, 129), (33, 119), (45, 142), (52, 132), (64, 157)], 1.4, 5), h=262,
                   marks=[(9, 117.5, "HH", UP), (15, 107, "HL", BLUE), (26, 130.5, "HH", UP), (33, 118, "HL", BLUE), (45, 143.5, "HH", UP), (52, 131, "HL", BLUE)])
    page(head("3.2 · Bullish structure", "Higher highs and higher lows") +
         p("In a bullish market structure, whether the coin is Bitcoin or an altcoin, on higher or lower time frames, price keeps printing <b class='up'>higher highs (HH)</b> and <b class='up'>higher lows (HL)</b>.") +
         fig(bull, "<b>The staircase up.</b> Each pullback stops above the previous one, each rally exceeds the previous high.") +
         g2(shot("p005_0", "<b>HH and HL</b> traced by hand on a 15-minute chart."), shot("p005_1", "<b>Real-time example</b> of bullish structure on the daily chart.")) +
         rule("How to use it", "Buy near higher lows. The structure stays valid while the most recent higher low holds on a candle <b>close</b>."))

    bear = candles(synth([(0, 160), (9, 142), (15, 151), (26, 129), (33, 139), (45, 114), (52, 125), (64, 100)], 1.4, 8), h=262,
                   marks=[(15, 152.5, "LH", DOWN), (26, 128, "LL", GOLD), (33, 140.5, "LH", DOWN), (45, 113, "LL", GOLD), (52, 126.5, "LH", DOWN)])
    page(head("3.3 · Bearish structure", "Lower highs and lower lows") +
         p("In a bearish market structure, on any time frame and any coin, price keeps printing <b class='dn'>lower highs (LH)</b> and <b class='dn'>lower lows (LL)</b>.") +
         fig(bear, "<b>The staircase down.</b> Rallies are sold earlier each time.") +
         g2(shot("p006_0", "<b>LH and LL</b> sketched on the daily chart."), shot("p006_1", "<b>Real example:</b> a distribution top rolling into a downtrend.")) +
         pro("break of structure", "A downtrend is questioned when price closes above the last lower high, and the change is far stronger if the next pullback then forms a higher low. One wick is not a reversal."))

    d = synth([(0, 104), (7, 98), (14, 103), (18, 100), (38, 112), (52, 92), (62, 87), (76, 104), (92, 118), (102, 116), (114, 99)], 1.0, 14)
    rs = rsi([x[3] for x in d])[18:]
    lo_i = min(range(22, 52), key=lambda i: rs[i])
    hi_i = max(range(58, 84), key=lambda i: rs[i])
    page(head("3.4 · Momentum", "Relative Strength Index (RSI)") +
         lead("RSI measures the speed and size of recent price changes on a 0 to 100 scale. Remember two zones.") +
         g2(co("ok", "Oversold zone (OSZ) · below 30", "Selling has been intense. A bounce becomes more likely."),
            co("warn", "Overbought zone (OBZ) · above 70", "Buying has been intense. Profit taking becomes more likely.")) +
         fig(candles(d, h=292, warm=18, rsi_panel=True, rsi_marks=[(lo_i, "oversold", UP), (hi_i, "overbought", DOWN)]),
             "<b>RSI calculated from the candles above</b> (14 periods). Readings under 30 and over 70 mark stretched conditions.") +
         rule("The HTF tip", "A higher time frame reading is more meaningful than a lower one. This applies to RSI and to every other analysis.") +
         shot("p008_0", "<b>Combined view:</b> price, RSI near the lower line and QQE turning green on the daily chart.", "108mm"))

    page(head("3.5 · The SK RSI rules", "Buy in parts, sell into strength") +
         g2(shot("p007_0", "<b>Oversold zone:</b> RSI touching the 30 line."), shot("p007_1", "RSI travelling between its two zones.")) +
         rule("The course rules", ul("A coin in the oversold zone is treated as a <b>buy zone</b>, Bitcoin or altcoin.",
                                     "Watch especially the band between <b>RSI 30 and RSI 20</b>.", "<b>Buy in parts. Never buy at a single price.</b>",
                                     "Start selling in the <b>overbought zone</b>.")) +
         table(["Part", "RSI level", "Of a $100 plan", "Cumulative"], [["1", "30", "$20", "$20"], ["2", "25", "$20", "$40"], ["3", "lower still", "$60", "$100"]], mono=(2, 3), cls="tight") +
         warn("oversold can stay oversold", "In a strong downtrend RSI can sit under 30 while price keeps collapsing. \"Oversold\" is a condition, not a guarantee.") +
         pro("three permissions before part one", checklist("Price is at a marked higher-time-frame demand zone.", "The higher-time-frame trend is not in free fall, or the plan is a small counter-trend trade.",
                                                            "An invalidation price is written down, and the size is set so that hitting it costs a planned, small amount.")))

    page(head("3.6 · QQE MOD", "Momentum pressure at a glance") +
         lead("QQE MOD is the histogram the course uses to see whether buying or selling pressure is building.") +
         g2(co("ok", "Green bars", "Momentum favours buyers. In course language: buying pressure."),
            co("warn", "Red bars", "Momentum favours sellers. In course language: selling pressure.")) +
         ok("Fact check · what QQE MOD measures", "QQE MOD is calculated from a <b>smoothed RSI</b> with volatility-style bands. It is a <b>momentum</b> indicator and does not read traded volume. Use it for momentum, and use the <b>volume bars</b> under price to confirm real participation.") +
         shot("p008_0", "<b>QQE MOD</b> in the lowest panel: the green cluster appears as momentum turns up from a weak RSI.", "158mm") +
         table(["QQE behaviour", "Volume bars", "Reading"], [["Green growing", "Rising", "Move has support"], ["Green fading", "Falling", "Advance losing energy; consider taking profit"],
                                                             ["Red growing", "Rising", "Sellers in control"], ["Red fading", "Falling", "Selling tiring; watch for a base"]], cls="tight"))

    page(head("3.7 · Divergences", "When price and momentum disagree") +
         lead("A divergence is an early warning that the engine under the move is changing.") +
         g2(fig(divergence("bear")), fig(divergence("bull"))) +
         table(["Type", "Price", "RSI", "Warning of"], [
             ["<b class='dn'>Bearish</b>", "Higher high (bullish structure continues)", "Lower high (dropping)", "A move down"],
             ["<b class='up'>Bullish</b>", "Lower low (price still falling)", "Higher low (rising)", "A move up"]]) +
         g2(shot("p008_1", "<b>Bearish divergence</b> sketch: price climbing while momentum drops."), shot("p008_2", "<b>Bullish divergence</b> sketch: price falling while momentum lifts.")) +
         pro("wait for the trigger", "Divergences can repeat several times before price turns. Act only after structure confirms: a break of the last lower high for longs, or of the last higher low for shorts."))

    quiz_page(mod, "Market Structure",
              ["I mark HH/HL or LH/LL on 1D before anything else.", "I can read OSZ and OBZ without hesitation.",
               "I never buy in a single order.", "I can spot both divergence types."],
              [("Which time frames are HTF in this course?", "12H, 1D and 1W."),
               ("Define a bullish market structure.", "Higher highs and higher lows."),
               ("Where do the oversold and overbought zones start?", "Below 30 and above 70."),
               ("Price makes a higher high, RSI makes a lower high. What is it?", "Bearish divergence."),
               ("What does QQE MOD measure?", "Momentum derived from a smoothed RSI, not traded volume.")])
