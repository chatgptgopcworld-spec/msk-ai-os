"""Modules 4-7."""
from kit import *
from charts import *


def m4():
    mod = "Module 04 · Supply & Demand"
    opener("04", "Module four (VVIP) · Technical analysis, part 2", "Supply &amp;<br>Demand", "Price moves because one side runs out. Find where that happens, and you know where to wait.",
           ["Support and resistance as demand and supply zones", "How whales and market makers cycle a range", "Ranges, repeated tests and confluence",
            "S/R flips, re-tests and the fair value gap"], '"We trade between the ranges."', mod, "Module 4 · Supply & Demand", 31)

    zone = candles(synth([(0, 104), (8, 119), (16, 101), (25, 121), (33, 100), (43, 118), (52, 102), (63, 120), (70, 106)], 1.1, 21, wick=.8), h=270,
                   zones=[(97, 102.5, UP, "DEMAND ZONE · SUPPORT"), (118, 123.5, DOWN, "SUPPLY ZONE · RESISTANCE")])
    page(head("4.1 · The core law", "Demand zones and supply zones") +
         lead("When demand for a coin increases while supply shrinks, its price rises.") +
         g2(co("ok", "Demand zone = support", "Wherever the coin <b>bounces from</b>. Buyers repeatedly step in here."),
            co("warn", "Supply zone = resistance", "Wherever the coin <b>rejects from</b>. Sellers repeatedly step in here.")) +
         fig(zone, "<b>The lower band</b> is demand (price bounces). <b>The upper band</b> is supply (price is rejected).") +
         shot("p009_0", "<b>Range between two lines</b>, hand-traced on the ETH 4H chart.", "132mm") +
         pro("draw zones, not hairlines", "Mark each level as a band that covers the wicks and closes of the turning points. Price rarely turns on one exact number."))

    page(head("4.2 · The players", "How whales and market makers operate") +
         lead("Large participants need liquidity. A range gives it to them, again and again.") +
         flow(("Accumulate", "buy in demand"), ("Pump", "price makes new highs"), ("Distribute", "take profit near supply"), ("Drop", "back to demand"), ("Repeat", "cycle again")) +
         rule("Worked example", "Suppose price can trade at <b>$2, $4, $6, $8 or $10</b>. The makers choose to buy at <b>$2</b>, the demand zone. Their money pushes price into new highs. As it approaches <b>$10</b> they start taking profit, and price falls back. The cycle repeats.") +
         fig(columns([("$2 · demand", 2, "BUY", UP), ("$4", 4, "hold", NEUTRAL), ("$6", 6, "hold", NEUTRAL), ("$8", 8, "hold", NEUTRAL), ("$10 · supply", 10, "SELL", DOWN)],
                     h=215, title_y="PRICE LADDER")) +
         h2("Trade with them, not for them") +
         table(["Late retail habit", "Zone-based habit"], [["Buys the big green candle near $10", "Waits for price to return near $2"],
                                                           ["Sells in panic at $2", "Has the invalidation just below demand"],
                                                           ["No target", "Target is the opposite zone"]]) +
         warn("zones fail", "\"Whales defend this level\" is a story until price proves it. Every zone trade needs an exit if the zone breaks."))

    page(head("4.3 · Ranges", "The three-test rule of thumb") +
         lead("Ranges exist on lower and higher time frames. A level that is tested again and again starts to weaken.") +
         rule("The course rule of thumb", "If support or resistance is tested <b>more than 3 times</b>, it is getting weak: chances rise that price <b>breaks up or down</b> and builds a new range. With <b>fewer than 3 tests</b>, the level is still considered strong.") +
         g2(shot("p010_0", "<b>Bullish scenario:</b> support holds, resistance is worked until price breaks."), shot("p010_1", "<b>Repeated tests</b> of both edges inside the range.")) +
         shot("p011_0", "<b>Bearish scenario:</b> support tested again and again, then it gives way.", "132mm") +
         table(["Situation", "Reading", "Plan"], [["1st or 2nd test", "Level likely to hold", "Trade the bounce, stop beyond the zone"],
                                                  ["3rd test", "Orders being used up", "Smaller size, quicker profit"],
                                                  ["4th test onward", "Break risk is high", "Stop fading it; prepare the break and re-test"]]) +
         ok("Tip", "<b>We always trade between the ranges.</b> In the example above, the trading range is $2 to $10."))

    page(head("4.4 · Confluence", "Build levels from HTF to LTF") +
         lead("In the course, the trading that happens between the range areas, where levels and activity cluster, is called confluence.") +
         shot("p011_1", "<b>Horizontal levels</b> on ETH 12H: price keeps reacting to the same areas.", "128mm") +
         steps(("Start on the 12H", "Draw only the levels that are obvious from a distance."),
               ("Drop to the 4H", "Add the zones that sit inside the 12H structure."),
               ("Finish on the 1H", "Fine-tune the entry area. Delete anything that adds noise.")) +
         shot("p011_2", "<b>Helper indicator:</b> beginners can use a community auto-support/resistance script (the course names <b>Auto-Support jamc</b>) as a guide.", "128mm") +
         pro("confluence means independent reasons", "A horizontal level plus a trend line plus an RSI condition is three reasons. Three momentum oscillators agreeing is one reason repeated three times."))

    flip = candles(synth([(0, 90), (8, 106), (15, 96), (23, 107), (30, 98), (40, 121), (49, 108), (62, 132)], 1.1, 33, wick=.8), h=262,
                   levels=[(108, "resistance becomes support", GOLD, "6 4")], marks=[(8, 107, "reject", DOWN), (49, 107, "re-test", UP)],
                   notes=[(37, 125, "break-out", UP)])
    page(head("4.5 · The flip", "S/R flip, break-out and re-test") +
         lead("After a genuine break-out, old resistance becomes new support. In a breakdown, old support becomes new resistance.") +
         fig(flip, "<b>Bullish S/R flip.</b> Rejected, rejected, broken, re-tested, continued.") +
         g2(shot("p012_0", "<b>Bullish</b> flip and break-out."), shot("p012_1", "<b>Bearish</b> flip: support lost, then sold on the re-test.")) +
         rule("Two ways in, no third way", "Either <b>wait to buy support</b>, or <b>wait and buy the break-out on the re-test</b>. Chasing the break-out candle is not on the list.") +
         pro("what counts as a break", "A candle <b>close</b> beyond the zone on your trading time frame, ideally with above-average volume. A wick through the line is often a liquidity grab."))

    fvg_d = synth([(0, 100), (8, 103), (12, 101), (13, 102), (14, 121), (15, 123), (22, 127), (31, 111), (40, 133)], .75, 41, wick=.7)
    fvg_d[13][:4] = [101.5, 103.5, 100.8, 103]
    fvg_d[14][:4] = [103, 120.5, 102.6, 120]
    fvg_d[15][:4] = [120, 123.5, 116.5, 122.5]
    fvg = candles(fvg_d, h=262, zones=[(103.5, 116.5, BLUE, "FAIR VALUE GAP")], marks=[(31, 111, "gap revisited", BLUE)])
    page(head("4.6 · Inefficient candles", "The fair value gap (FVG)") +
         lead("A very large red or green candle moves through prices too quickly for normal two-way trade. The course calls these inefficient candles.") +
         fig(fvg, "<b>Three-candle view:</b> the gap is the space between the wick of the candle before the big one and the wick of the candle after it.") +
         shot("p012_2", "<b>Fair value gaps</b> circled on the ETH 12H chart, later revisited.", "142mm") +
         rule("The course idea", "Price tends to come back and <b>fill</b> these inefficient areas, so they are useful targets and potential reaction zones.") +
         ok("Fact check", "The original notes say the gap is <b>always</b> filled. Many gaps are filled, but some take months and some never are. Treat an FVG as a <b>likely magnet</b>, never as a guarantee that justifies holding a losing trade."))

    quiz_page(mod, "Supply & Demand",
              ["I draw zones as bands from the HTF down.", "I count how many times a level has been tested.", "I buy support or the re-test, not the spike.", "I know where my zone idea is wrong."],
              [("What is a demand zone?", "The area price bounces from: support."),
               ("What does a fourth test of support suggest?", "The level is weakening; break risk is high."),
               ("What happens to resistance after a real break-out?", "It becomes support (S/R flip)."),
               ("What are the two permitted entries around a break?", "Buy support, or buy the re-test of the break-out."),
               ("Is a fair value gap always filled?", "No. It often is, but there is no guarantee.")])


def m5():
    mod = "Module 05 · Trend Lines & Levels"
    opener("05", "Module five", "Trend Lines &amp;<br>Level-to-Level", "A trend is your friend, until it ends. Here is how to draw it, and how to trade from one level to the next.",
           ["Drawing valid trend lines", "Level-to-level trading", "The quarter method with the Fibonacci tool", "Turning your map into a trade plan"],
           '"A trend is your friend, until it ends."', mod, "Module 5 · Trend Lines & Level-to-Level", 44)

    tl = candles(synth([(0, 96), (6, 108), (14, 101), (23, 119), (31, 112), (41, 131), (49, 124), (58, 142), (66, 127), (74, 117)], .9, 52, wick=.6), h=262,
                 lines=[((0, 93), (66, 135.5), GOLD, None)], marks=[(14, 101, "touch 1", BLUE), (31, 112, "touch 2", BLUE), (49, 124, "touch 3", BLUE)],
                 notes=[(70, 135, "break", DOWN)])
    page(head("5.1 · Trend lines", "Three touches make a line") +
         lead("Zoom out until the direction is obvious. Then connect what price has already respected.") +
         fig(tl, "<b>Three touch points</b> validate the line. A decisive close beyond it warns that the trend is ending.") +
         g2(shot("p013_0", "<b>Channel touches</b> marked on BTC 4H."), shot("p013_1", "<b>Parallel trend lines</b> framing a rising channel.")) +
         rule("The rules", ul("<b>Zoom out</b> first and find the trend.", "Require at least <b>3 touch points</b>.", "Draw on a <b>higher time frame</b> whenever possible.")) +
         pro("be consistent", "Choose wicks or closes for a line and keep to it. If you need to redraw a line every few candles to keep it alive, it is not a line."))

    q = candles(synth([(0, 98), (7, 74), (13, 83), (21, 49), (28, 61), (35, 12), (43, 27), (50, 22), (60, 52), (67, 44), (78, 76)], 1.7, 61), h=300,
                levels=[(100, "100 · range high", DOWN, None), (75, "75", GOLD, "6 4"), (50, "50 · mid-point", INK, "6 4"), (25, "25", GOLD, "6 4"), (0, "0 · range low", BLUE, None)])
    page(head("5.2 · Level to level", "The quarter method") +
         steps(("Find the top", "On the HTF, look to the left for the closest meaningful resistance. Mark it with a red line."),
               ("Find the bottom", "Locate the bottom of the range and mark it blue."),
               ("Split the range", "Mark 25, 50 (mid-point) and 75 between them.")) +
         fig(q, "<b>A range from 0 to 100</b> divided into quarters. Each line is a possible reaction area and a natural target for the line below it.") +
         shot("p013_2", "<b>Reading to the left:</b> nearest resistance above, rising floor below (BTC 12H).", "135mm") +
         rule("Level-to-level logic", "Enter at one level, take profit into the next. If price accepts above the mid-point, the upper half is in play; if it loses the mid-point, respect the lower half."))

    page(head("5.3 · The marking workflow", "From Fibonacci tool to clean chart") +
         shot("p014_0", "<b>Step 1:</b> apply TradingView's <b>Fib Retracement</b> tool from range high to range low on the HTF.", "112mm") +
         shot("p014_1", "<b>Step 2:</b> convert the useful fib areas into <b>horizontal levels</b>, then delete the fib tool.", "112mm") +
         shot("p014_2", "<b>Step 3:</b> refine on 4H with the auto-support helper, then mark 1H. Switch the helper <b>off</b> when done.", "112mm") +
         flow(("HTF fib", "mark 0-25-50-75-100"), ("Delete fib", "keep horizontals"), ("4H", "helper on, mark S/R"), ("1H", "reset view, mark"), ("Helper off", "trade your map")) +
         ok("Tool note", "The tool is called <b>Fib Retracement</b>. Its default ratios are 0.236, 0.382, 0.5, 0.618 and 0.786. For the course's quarter method, set the levels to <b>0, 0.25, 0.5, 0.75 and 1</b> in the tool settings."))

    page(head("5.4 · The decision", "\"Give me a trade.\" Now what?") +
         shot("p015_0", "<b>Back on the 12H:</b> add the trend line over the finished level map.", "100mm") +
         steps(("Mark the levels", "Use the workflow on the previous page."), ("Observe the trend line", "Is price above it, below it, or testing it?"),
               ("Find the confluence", "Where do level, trend line and past reactions meet?"), ("Size by strength", "Strong confluence: planned size. Weak: a small slice first.")) +
         g2(shot("p015_1", "<b>Confluence area</b> circled: many past reactions."), shot("p015_2", "<b>Entry logic</b> at support above the rising line.")) +
         rule("Weak support rule", "If there is little confluence to the left (near the all-time high, for example), treat the support as <b>weak</b>: take only a slice at support, and invest the rest nearer the trend line.") +
         pro("write the failure first", "\"If a 4H candle closes below ______, the idea is wrong and I exit.\" Fill in the blank before the first order."))

    quiz_page(mod, "Trend Lines & Levels",
              ["My trend lines have at least three touches.", "I can build a quarter map in five minutes.", "I delete helper tools once levels are marked.", "I scale in more slowly when confluence is weak."],
              [("How many touch points validate a trend line?", "At least three."),
               ("Name the five marks in the quarter method.", "0, 25, 50 (mid-point), 75 and 100."),
               ("Which TradingView tool is used to find them?", "Fib Retracement."),
               ("Support has little confluence. How do you enter?", "A small slice at support, the rest near the trend line.")])


def m6():
    mod = "Module 06 · Dominance, Pairs & Macro"
    opener("06", "Module six", "BTC Dominance<br>&amp; the Macro Map", "No coin trades alone. Check where the money is, and what the wider world is doing.",
           ["Bitcoin dominance and market capitalisation", "Judging a coin against its BTC and ETH pairs", "The CME gap, updated for 24/7 futures",
            "The dollar index, Nasdaq and S&P 500"], '"Strength is relative."', mod, "Module 6 · BTC Dominance & Trading Pairs", 57)

    page(head("6.1 · Dominance", "Where is the money sitting?") +
         lead("Search BTC.D on TradingView. It shows how much of the total crypto market capitalisation sits in Bitcoin.") +
         eq("BTC.D = Bitcoin market cap ÷ total crypto market cap × 100", "Market cap = price × circulating supply: how much value the market assigns to an asset") +
         table(["BTC price", "BTC.D", "Typical reading for altcoins"], [
             ["Rising", "Rising", "Money prefers Bitcoin; many alts lag"], ["Rising", "Falling", "Risk appetite spreading; alts often outperform"],
             ["Falling", "Rising", "Flight to relative safety; alts usually fall harder"], ["Falling", "Falling", "Money leaving BTC; check whether it goes to alts or stablecoins"],
             ["Sideways", "Falling", "Often the friendliest backdrop for selected alts"]]) +
         warn("tendencies, not laws", "Stablecoins and newly listed tokens change dominance too. Use BTC.D as context, then confirm on the coin's own chart.") +
         h2("6.2 · Trading pairs") +
         p("Look at a coin against <b>BTC</b> or <b>ETH</b> as well as against the dollar. If it holds up or recovers better than Bitcoin, it is showing genuine strength, and the course expects such coins to perform well in a bull market.") +
         steps(("Open COIN/BTC", "Is the structure making higher lows against Bitcoin?"), ("Compare the last sell-off", "Did it fall less, and recover faster?"),
               ("Confirm in dollars", "A strong BTC pair during a crash can still be a losing dollar trade.")))

    page(head("6.3 · CME gap", "The weekend gap, then and now") +
         lead("CME is a large regulated derivatives exchange. For years its Bitcoin futures closed for the weekend while the spot market never slept.") +
         fig(cme_gap(), "<b>Course example:</b> CME closes Friday at $5, spot runs to $7 over the weekend. The untraded space between $5 and $7 on the CME chart is the gap. It works in both directions.") +
         ok("Fact check · important update", "CME Group moved its cryptocurrency futures and options to <b>24/7 trading on 29 May 2026</b>, with only short maintenance windows. With no weekend closure, new weekend gaps should no longer form the way they used to.") +
         rule("How to use it now", ul("<b>Older unfilled gaps</b> remain visible on CME charts. Some traders still watch them as levels.",
                                      "Give them <b>less weight each month</b> and never enter on a gap alone.",
                                      "If you study historical data, remember gaps often filled, but not always and not on schedule.")) +
         pro("what replaces it", "For weekend context, watch Friday's high and low, the weekend range, and how Monday's session accepts or rejects that range."))

    import math, random
    rnd = random.Random(4)
    base = [math.sin(i / 11) * 3 + math.sin(i / 4.3) * .8 + i * .02 for i in range(90)]
    dxy = [104 + b + rnd.gauss(0, .25) for b in base]
    btc = [100 - b * 3.1 + rnd.gauss(0, 1.1) + (i * .12) for i, b in enumerate(base)]
    page(head("6.4 · Macro", "The dollar and the stock market") +
         lead("Make the US Dollar Index part of your routine. It measures the dollar against a basket of six major currencies.") +
         fig(stacked_lines(dxy, btc, "DXY · US DOLLAR INDEX", "BITCOIN", GOLD, BLUE), "<b>The classic inverse tendency:</b> a falling dollar has often coincided with a rising crypto market. Invented data, drawn to show the idea.") +
         table(["Market", "Symbol", "Usual relationship with crypto"], [
             ["US Dollar Index", "DXY", "<b class='dn'>Tends to be inverse</b>"], ["Nasdaq 100", "NDX", "<b class='up'>Tends to move together</b>"],
             ["S&amp;P 500", "SPX", "<b class='up'>Tends to move together</b>"]], mono=()) +
         ok("Fact check", "The course states these relationships as fixed. They are <b>correlations</b>: strong in some periods, weak or reversed in others. The S&amp;P 500 symbol is <b>SPX</b>.") +
         pro("the Monday macro check", checklist("DXY daily trend: up / down / range", "NDX and SPX daily trend: up / down / range",
                                                 "Any major US data release or central bank decision this week?", "Does the macro picture support my planned direction?")))

    quiz_page(mod, "Dominance & Macro",
              ["I check BTC.D before buying an altcoin.", "I compare coins on their BTC pair.", "I know why CME gaps matter less since May 2026.", "I review DXY, NDX and SPX weekly."],
              [("What does BTC.D show?", "Bitcoin's share of total crypto market capitalisation."),
               ("Why look at a COIN/BTC chart?", "To see whether the coin is stronger or weaker than Bitcoin."),
               ("What changed for CME crypto futures on 29 May 2026?", "They moved to 24/7 trading, so weekend gaps should no longer form as before."),
               ("What is the usual DXY relationship with crypto?", "Tends to be inverse, though not always.")])


def pattern_chart(way, seed, lines=(), levels=(), marks=(), notes=(), h=240, vol=None):
    return candles(synth(way, .95, seed, wick=.65, vol=vol), h=h, lines=lines, levels=levels, marks=marks, notes=notes, volume=vol is not None)


def m7():
    mod = "Module 07 · Chart Patterns & Volume"
    opener("07", "Module seven", "Chart Patterns<br>&amp; Volume", "Patterns are the footprints of a fight between buyers and sellers. Volume tells you who is winning.",
           ["Bullish: double bottom, falling wedge, round bottom", "Bearish: double top, rising wedge, rounded top",
            "Using bearish patterns to book spot profit", "Real break-outs versus fake-outs"], '"Pattern proposes. Volume disposes."', mod, "Module 7 · Chart Patterns & Volume", 68)

    db = pattern_chart([(0, 130), (10, 101), (18, 117), (27, 101), (38, 119), (43, 116), (56, 137)], 71,
                       levels=[(118, "neckline", INK, "6 4"), (136, "target: highest resistance on the left", UP, "3 4")],
                       marks=[(10, 100, "bottom 1", UP), (27, 100, "bottom 2", UP), (43, 117, "re-test", BLUE)])
    page(head("7.1 · Bullish reversal", "Double bottom · the \"W\"") +
         lead("Price visits one area twice and prints roughly equal lows. The neckline is the key.") +
         fig(db) +
         g2(shot("p017_0", "<b>Example 1</b> · BTC 4H around the neckline."), shot("p017_1", "<b>Example 2</b> · BTC daily with QQE turning.")) +
         table(["Element", "Rule"], [["Structure", "Two visits to the same area, equal lows"], ["Trigger", "Break of the neckline"],
                                     ["Entry", "Neckline now acts as support: buy the re-test"], ["Target", "Look left for the highest resistance"],
                                     ["Invalid", "Close back under the neckline and then under the lows (premium addition)"]], cls="tight"))

    fw = pattern_chart([(0, 96), (8, 134), (14, 116), (21, 127), (27, 110), (34, 118), (40, 106), (46, 112), (51, 105), (57, 121), (66, 136)], 73,
                       lines=[((8, 136), (56, 112), INK, None), ((14, 114.5), (56, 102.5), INK, None)], levels=[(135, "T.P: resistance to the left", UP, "3 4")],
                       marks=[(57, 121, "break-out", UP)])
    page(head("7.2 · Bullish pattern", "Falling wedge") +
         lead("A falling upper line and a falling lower line that squeeze together. Price plays ping-pong between them.") +
         fig(fw, "<b>Near the apex</b> the odds favour an upward break. Targets are the higher resistance points to the left.") +
         shot("p018_0", "<b>Real example</b> on BTC daily: wedge, break-out, move into resistance.", "126mm") +
         g2(shot("p018_1", "<b>Clean sketch</b> of the shape."), shot("p018_2", "<b>Second example</b> with the target line.")) +
         rule("Tip", "These patterns can be very useful, but only when you can find real <b>touch points</b> on both lines. Wait for a close outside the wedge before acting."))

    rb = pattern_chart([(0, 139), (7, 141), (10, 108), (16, 102), (23, 99), (30, 100), (37, 98), (44, 103), (50, 108), (57, 119), (65, 132)], 75,
                       notes=[(9, 146, "big red candle", DOWN), (30, 91, "side-by-side base", INK), (57, 131, "upside", UP)])
    page(head("7.3 · Bullish pattern", "Big red candle round bottom") +
         lead("A violent sell candle, then price moves sideways and slowly curves up.") +
         fig(rb, "<b>The shape:</b> shock, boredom, curve, recovery.") +
         g2(shot("p019_0", "<b>Example 1:</b> the idea sketched, with shrinking volume under the base."), shot("p019_1", "<b>Example 2:</b> rounding base on BTC daily, then an advance.")) +
         pro("confirmation", "Buy only after price reclaims the top of the sideways base. Put the invalidation under the base low."))

    dt = pattern_chart([(0, 98), (11, 133), (19, 117), (28, 134), (38, 115), (43, 118), (56, 96)], 77,
                       levels=[(116.5, "neckline", INK, "6 4")], marks=[(11, 134, "top 1", DOWN), (28, 135, "top 2", DOWN), (43, 118, "bearish re-test", GOLD)])
    page(head("7.4 · Bearish patterns", "Double top · the \"M\"") +
         p("Bearish patterns are used mostly by futures traders, but spot holders can use them to <b>book profit and exit</b>.") +
         fig(dt, "<b>Two tops, one neckline.</b> The second top equals the first or deviates slightly. A neckline break opens the downside.") +
         g2(shot("p020_0", "<b>W versus M</b>, drawn side by side."), shot("p020_1", "<b>Double top</b> on BTC 4H against its neckline.")) +
         shot("p021_0", "<b>Follow-through:</b> repeated rejections and a continued slide after the neckline fails.", "84mm") +
         table(["Spot holder", "Futures trader"], [["Take profit into the second top; exit more if the neckline breaks", "Consider a short on the neckline re-test, stop above the re-test high"]]))

    rw = pattern_chart([(0, 128), (8, 96), (14, 114), (20, 104), (27, 122), (33, 113), (40, 130), (46, 122), (51, 135), (57, 119), (61, 123), (72, 98)], 79,
                       lines=[((14, 115.5), (55, 139), INK, None), ((8, 94.5), (56, 127), INK, None)], marks=[(57, 119, "break-down", DOWN), (61, 124, "re-test", GOLD)])
    page(head("7.5 · Bearish pattern", "Rising wedge") +
         lead("Two rising lines that converge. Price climbs, but with less and less conviction.") +
         fig(rw, "<b>Typical sequence:</b> downside break, bearish re-test, continuation lower.") +
         g2(shot("p021_1", "<b>The model</b> as taught in the course."), shot("p022_0", "<b>Real example</b> on BTC daily.")) +
         rule("The warning cluster", "A rising wedge with <b>RSI at a peak</b> and <b>QQE momentum fading</b> suggests the wedge is likely to break down."))

    rt = pattern_chart([(0, 92), (9, 106), (17, 120), (25, 130), (32, 133), (39, 131), (46, 122), (54, 108), (64, 93)], 81,
                       notes=[(32, 142, "rounded top", DOWN), (54, 124, "momentum rolls over", INK, "start")])
    page(head("7.6 · Bearish pattern", "Rounded top") +
         lead("The mirror of the round bottom: buying slowly dies, and price arcs over.") +
         fig(rt) +
         g2(shot("p022_1", "<b>Rounded top</b> at a major BTC high."), shot("p023_0", "<b>The aftermath:</b> a long, stepped decline.")) +
         rule("What to do", ul("Spot holders: scale out as the arc completes and momentum fades.", "Futures traders: wait for the base of the arc to break, then judge the re-test.")) +
         table(["Bullish family", "Bearish family", "Common trigger"], [["Double bottom", "Double top", "Neckline close and re-test"],
                                                                        ["Falling wedge", "Rising wedge", "Close outside the wedge"],
                                                                        ["Round bottom", "Rounded top", "Break of the arc's base"]]))

    real_vol = {i: 22 for i in range(0, 40)}
    real_vol.update({i: v for i, v in zip(range(30, 40), [95, 92, 98, 90, 94, 88, 92, 86, 90, 85])})
    fake_vol = {i: 22 for i in range(0, 40)}
    fake_vol.update({i: v for i, v in zip(range(30, 40), [100, 34, 26, 22, 20, 28, 30, 26, 22, 20])})
    real = candles(synth([(0, 100), (10, 105), (20, 100), (29, 104), (31, 114), (39, 128)], .8, 83, vol=real_vol), h=228, volume=True,
                   levels=[(106, "range high", INK, "6 4")], notes=[(24, 124, "volume keeps coming: sustainable", UP, "middle")])
    fake = candles(synth([(0, 100), (10, 105), (20, 100), (29, 104), (30, 116), (33, 108), (39, 97)], .8, 84, vol=fake_vol), h=228, volume=True,
                   levels=[(106, "range high", INK, "6 4")], notes=[(19, 117, "one big candle, no follow-through", DOWN, "middle")])
    page(head("7.7 · Volume", "Real break-out or fake-out?") +
         lead("When price pumps, the supporting bars must keep showing up.") +
         fig(real, "<b>Sustainable pump:</b> the volume bars after the first strong one stay close to its height.") +
         fig(fake, "<b>Fake-out:</b> a big candle forms, then there is no follow-through volume.") +
         rule("The course test", "Watch the green volume bars (and QQE) during a pump. They should keep supporting the move, with the later bars comparable to the first. If a big candle appears and volume does not follow, suspect a <b>fake pump or fake dump</b>."))

    page(head("7.8 · Study cases", "Fake-outs on real charts") +
         shot("p023_1", "<b>Reading participation:</b> an advance judged against the volume and momentum underneath it.", "70mm") +
         g2(shot("p024_0", "<b>Divergent participation:</b> price pushes up while volume and RSI slope down."), shot("p024_1", "<b>Fake-out:</b> a spike that is immediately unwound.")) +
         pro("the fake-out filter", checklist("Did the candle <b>close</b> beyond the level on my trading time frame?", "Is break-out volume clearly above the recent average?",
                                              "Do the next one or two candles hold outside the level?", "Does the higher time frame allow this direction?", "Can I wait for the re-test instead?")) +
         warn("thin markets", "Small-cap coins can be pushed through a level with very little money. The smaller the market, the more confirmation you need."))

    quiz_page(mod, "Patterns & Volume",
              ["I can draw all six patterns from memory.", "I wait for a close, not a wick.", "I check volume on every break.", "I use bearish patterns to protect spot profit."],
              [("What triggers a double bottom?", "A break of the neckline, ideally entered on the re-test."),
               ("Which way does a falling wedge usually break?", "Upward."),
               ("Name two warning signs inside a rising wedge.", "RSI at a peak and QQE momentum fading."),
               ("A huge candle has no follow-through volume. What is it likely to be?", "A fake-out."),
               ("Where is the target of a double bottom?", "The highest resistance point to the left.")])
