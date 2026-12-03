"""Modules 8-11."""
from kit import *
from charts import *


def m8():
    mod = "Module 08 · DCA, Bollinger & Portfolio"
    opener("08", "Module eight", "DCA, Bollinger<br>&amp; Portfolio", "How you enter, how you read volatility, and how you divide your capital.",
           ["Dollar cost averaging the SK way", "Bollinger Bands: top, middle, bottom", "The squeeze before the big move",
            "The 20 / 20 / 60 portfolio and compounding"], '"Buy in parts. Think in portfolios."', mod, "Module 8 · DCA, Bollinger & Portfolio", 82)

    d = synth([(0, 112), (12, 100), (18, 104.5), (27, 97), (33, 100.5), (40, 93), (52, 104), (64, 115)], .55, 91, wick=.6)
    c = candles(d, h=262, levels=[(95.1, "average cost ≈ 95.1", GOLD, "6 4"), (89, "invalidation", DOWN, "3 4")],
                marks=[(12, 100, "$20 at 100", UP), (27, 97, "$20 at 97", UP), (40, 93, "$60 at 93", UP)])
    page(head("8.1 · Dollar cost averaging", "What DCA is and how to use it") +
         lead("DCA means Dollar Cost Averaging: instead of investing everything at one price, you buy in parts.") +
         p("You receive a signal to buy and you have $100. With confluence and support in view, you do not put the full $100 in at one point. Buy <b>$20</b>, then another <b>$20</b>, and place the remaining <b>$60</b> at the strongest point. Your average cost lands between the three.") +
         fig(c, "<b>Illustrative:</b> three fills at 100, 97 and 93 with 20 / 20 / 60 weighting.") +
         shot("p025_0", "<b>DCA around a level:</b> planning entries as price slips under support.", "106mm") +
         eq("average cost = total $ ÷ total coins = 100 ÷ (20/100 + 20/97 + 60/93) ≈ $95.12") +
         warn("DCA is not a rescue plan", "Planned parts with a fixed invalidation are risk control. Adding more and more to a losing trade with no exit is how accounts disappear."))

    b = synth([(0, 100), (9, 108), (16, 95), (25, 110), (34, 97), (43, 111), (52, 96), (61, 109), (70, 99), (80, 110), (90, 101)], 1.1, 93)
    page(head("8.2 · Volatility", "Bollinger Bands") +
         lead("Three lines: an upper band, a middle average and a lower band. Price tends to travel between the outer two.") +
         fig(candles(b, h=228, warm=18, band=boll([x[3] for x in b])), "<b>Calculated bands</b> (20 periods, 2 standard deviations) on invented candles.") +
         rule("The course reading", ul("The <b>top band</b> usually gets respected: price turns down from it, on any time frame.", "In good conditions the <b>bottom band</b> is respected too: price turns up.",
                                       "Keep one eye on <b>RSI</b> at both bands.", "<b>Make your HTF levels first</b>, then take the trade.")) +
         table(["Location", "RSI", "Spot holder", "Futures trader"], [["Top band", "Overbought", "Take profit in parts", "Short with the 3-entry rule"],
                                                                     ["Bottom band", "Oversold", "Buy in parts", "Long with the 3-entry rule"]], cls="tight") +
         g2(ok("Fact check", "One line of the original notes pairs the top band with an <b>oversold</b> RSI for a short. The intended pairing, used everywhere else in the course, is <b>top band + overbought</b>."),
            shot("p026_0", "<b>Bands in action</b> on BTC 4H: a tag of the top band, then the turn.")))

    sq = synth([(0, 100), (7, 108), (13, 95), (20, 106), (27, 98), (33, 103), (38, 100), (43, 102), (48, 100.6), (53, 101.6), (57, 101), (62, 110), (68, 118), (76, 128)], .55, 95)
    page(head("8.3 · The squeeze", "Quiet before the move") +
         fig(candles(sq, h=268, warm=18, band=boll([x[3] for x in sq])), "<b>Bands pinch, then expand.</b> Volatility contracts before it releases.") +
         rule("The course tips", ul("A <b>squeeze</b> means a big move is about to happen.", "Bands turning <b>upward</b> favour an upside break; bands turning <b>down</b> with price near the bottom favour a downside break.",
                                    "The <b>bigger the time frame</b>, the bigger the move out of a squeeze.", "Band respect works best when the bands are <b>wide apart</b> with room between price and the far band.")) +
         shot("p027_0", "<b>Squeeze to expansion</b> on BTC 4H.", "112mm") +
         pro("direction is not given", "A squeeze forecasts movement, not direction. Let a close outside the band, supported by volume, decide. Expect one false start."))

    page(head("8.4 · Portfolio management", "Three portfolios, not one") +
         lead("Split capital by time horizon so that one bad trade can never trap everything.") +
         fig(donut([(20, SEG[0], "Short term (S)", "trades lasting 2 to 10 days"), (20, SEG[1], "Mid term (M)", "higher-time-frame trades, 1 to 3 months"),
                    (60, SEG[2], "Long term (L)", "held 1 to 2 years: pre-halving to bull-market end")])) +
         table(["Portfolio", "Share", "On $10,000", "Time frames", "Review"], [
             ["Short term", "20%", "$2,000", "15m to 4H", "Daily"], ["Mid term", "20%", "$2,000", "12H to 1W", "Weekly"], ["Long term", "60%", "$6,000", "1W and cycle", "Monthly"]], mono=(1, 2)) +
         h2("Why the biggest slice is long term") +
         p("Imagine a trade: enter at $1, take profit at $1.20 (+20%). You take it, then price falls back to $1.00. If your short-term bucket is <b>60%</b>, FOMO and weak risk control can pull you back in with that whole bucket. If the coin then crashes another <b>30 to 40%</b>, 60% of your money is stuck in one short-term trade and you cannot act on anything else.") +
         rule("Keep the short-term bucket small", "You are always hunting the ideal entry. A small bucket makes a wrong entry survivable.") +
         pro("keep a cash reserve", "Inside each bucket, unused money may stay in cash or stablecoins. Percentages are ceilings, not an order to be fully invested. Money for rent, fees or emergencies belongs in none of them."))

    page(head("8.5 · Compounding", "Turn trade profits into long-term coins") +
         lead("In the long-term portfolio, focus on accumulating coins of your chosen projects rather than watching price.") +
         flow(("Short &amp; mid-term trades", "generate profit"), ("Half of profit", "buy long-term coins"), ("Other half", "withdraw or trade"), ("Bull market", "scale out slowly")) +
         table(["Situation", "What the course does with it"], [
             ["Mid-term trade reaches 2×", "Keep trading with 1×; use the other 1× to buy your long-term coins"],
             ["$100 short-term trade makes 20% ($20)", "$10 buys long-term coins; $10 is withdrawn or traded"],
             ["You hold 1,000 coins before the bull run", "Keep compounding the count before the bull market starts"],
             ["Coin bought at $1 runs 6× to 8×", "No need for new entries; take profit gradually as the market tops"]]) +
         h2("Re-entering after a winner") +
         p("You made $200 on a $1,000 trade and want to buy the re-test. <b>Do not go back in with $1,000.</b> Use <b>$200 to $300</b>. Even a 30% loss on $300 is $90, so the day stays well in profit.") +
         eq("banked profit $200 − worst case 30% × $300 = $110 still ahead") +
         warn("long-term holding is not risk free", "Many altcoins never return to their highs. Diversify, set a thesis that can be proven wrong, and take profit on the way up instead of waiting for the perfect top.") +
         shot("p027_0", "<b>Expansion phase</b>: when a position runs, the job changes from finding entries to protecting gains.", "100mm"))

    quiz_page(mod, "DCA, Bollinger & Portfolio",
              ["I plan all entry parts and the invalidation before the first fill.", "I can read a squeeze without guessing direction.",
               "My capital is split into S, M and L buckets.", "I have a rule for moving profits into long-term holdings."],
              [("What are the three DCA weights?", "20%, 20% and 60%."),
               ("What does a Bollinger squeeze suggest?", "A large move is likely; direction needs confirmation."),
               ("State the portfolio distribution.", "20% short term, 20% mid term, 60% long term."),
               ("You made $200 on a $1,000 trade. How much may you re-enter with?", "About $200 to $300."),
               ("How long do mid-term trades last?", "About 1 to 3 months.")])


def m9():
    mod = "Module 09 · Moving Averages & Sentiment"
    opener("09", "Module nine", "Trend Health,<br>Sentiment &amp;<br>Fundamentals", "Three lenses: what the averages say, what the crowd feels, and what cannot change.",
           ["The Bull Market Support Band", "EMA Ribbon on any time frame", "Fear & Greed and social sentiment", "Fundamental analysis and narratives"],
           '"Check the health before you take the trade."', mod, "Module 9 · Moving Averages & Sentiment", 96)

    w = synth([(0, 70), (20, 55), (34, 62), (48, 88), (55, 82), (64, 104), (70, 94), (80, 121), (87, 108), (95, 128), (100, 112), (112, 82), (116, 92), (124, 66)], 1.7, 101)
    cl = [x[3] for x in w]
    s20, e21 = sma(cl, 20), ema(cl, 21)
    bm = candles(w, h=286, warm=30, overlays=[(s20, BLUE, 2, "20-week SMA"), (e21, GOLD, 2, "21-week EMA")],
                 notes=[(32, 135, "held as support", UP), (84, 112, "lost, then resistance", DOWN)])
    page(head("9.1 · The health check", "Bull Market Support Band") +
         lead("Two weekly averages form a band: the 20-week simple moving average and the 21-week exponential moving average.") +
         fig(bm, "<b>Calculated averages</b> on invented weekly candles.") +
         table(["Weekly condition", "Course reading"], [["Price above the band and holding it as support (either line)", "<b class='up'>Healthy; a pump tends to follow</b>"],
                                                        ["Price breaks below the band", "<b class='dn'>Band turns into resistance; bearish trend begins</b>"],
                                                        ["Repeated successful re-tests", "Healthy: support is checked, then price moves up"]]) +
         rule("How to apply it", ul("Always use the <b>weekly</b> time frame.", "Use it for <b>Bitcoin</b>, to judge the health of the whole market.",
                                    "The course uses BTC on <b>Bitstamp</b> because of its long price history.")) +
         pro("closes, not wicks", "Judge the band on weekly <b>closes</b>. Mid-week piercings happen often and reverse."))

    page(head("9.2 · On the chart", "The band: held and lost") +
         shot("p029_0", "<b>Holding the band</b> (BTC weekly): price rides above the averages.", "158mm") +
         shot("p030_0", "<b>Losing the band:</b> the sketched path shows rejection and continuation lower.", "158mm") +
         dark("Reading rule", "Above the band, look for buyable pullbacks. Below the band, treat rallies into it with suspicion and trade smaller."))

    e = synth([(0, 80), (16, 76), (30, 94), (38, 90), (50, 112), (58, 106), (72, 128), (84, 112), (92, 117), (106, 92), (118, 82)], 1.1, 103)
    ec = [x[3] for x in e]
    ribbon = [(ema(ec, n), col, 1.2, "") for n, col in ((20, "#C2413A"), (25, "#D0603B"), (30, "#DA7F3C"), (35, "#DF9B3F"), (40, "#D9B045"), (45, "#C7B84E"), (50, "#A9B75B"), (55, "#85B06A"))]
    page(head("9.3 · EMA Ribbon", "Above is bullish, below is bearish") +
         p("The course uses <b>EMA Ribbon [Krypt]</b>, a stack of several exponential averages. It works on any time frame and any coin.") +
         fig(candles(e, h=258, warm=24, overlays=ribbon), "<b>Ribbon of eight EMAs</b> (20 to 55) on invented candles.") +
         g2(shot("p030_1", "<b>Price above the ribbon</b> (BTC 1H): bullish."), shot("p031_0", "<b>Price below the ribbon</b> (BTC 4H): bearish.")) +
         table(["Position", "State", "Approach"], [["Above the ribbon", "<b class='up'>Bullish</b>", "Favour longs and buy pullbacks"],
                                                  ["Inside the ribbon", "Undecided", "Wait"], ["Below the ribbon", "<b class='dn'>Bearish</b>", "Protect capital; rallies are suspect"]], cls="tight") +
         rule("Note", "It can be used on any coin and time frame, but readings are <b>better on higher time frames</b>."))

    page(head("9.4 · Sentiment analysis", "What the market feels") +
         lead("Sentiment is the overall mood. X (Twitter) is a good place to feel it; the free Fear &amp; Greed Index at alternative.me puts a number on it.") +
         fig(gauge()) +
         rule("The course equivalence", ul("<b>Fear</b> behaves like an <b>oversold zone</b>.", "<b>Greed</b> behaves like an <b>overbought zone</b>.",
                                           "As the index pushes into greed, start planning exits: everyone feeling bullish is not proof that price keeps pumping.")) +
         p("Fear and greed are amplified by media and personalities. The course's example is <b>Dogecoin and Elon Musk</b>: attention moved the mood, and the mood moved the price.") +
         pro("use it as a dial, not a trigger", "Extreme readings can persist for weeks. Let sentiment adjust your <b>size and profit-taking speed</b>; let price structure give the entry.") +
         table(["Reading", "Size", "Behaviour"], [["Extreme fear", "Build slowly in planned parts", "Research, buy zones"], ["Neutral", "Normal", "Trade your setups"], ["Extreme greed", "Reduce", "Scale out, tighten invalidation"]], cls="tight"))

    page(head("9.5 · Fundamental analysis", "What does not change with the candle") +
         lead("Technical and sentiment readings flip constantly. Fundamentals are set by how a project is designed and used.") +
         h2("Bitcoin, as the course frames it") +
         stats(("21 M", "maximum supply; issuance ends after it is reached"), ("Hedge", "positioned as protection against inflation"), ("Track record", "has tended to out-perform other assets over long spans")) +
         ok("Fact check", "The original notes give a supply of 22 M. Bitcoin's cap is <b>21 million</b>. \"Inflation hedge\" and out-performance are investment narratives with periods where they did not hold.") +
         h2("Questions for any other coin") +
         table(["Area", "Ask"], [["Narrative", "What story is the market buying, and is it early or crowded?"], ["Supply", "Total and circulating supply? How much unlocks soon, and to whom?"],
                                 ["Use", "Who needs this token, and what happens if they stop?"], ["Team &amp; code", "Public people, audits, active development?"],
                                 ["Liquidity", "Could you sell your position without moving the price?"], ["Concentration", "How much do the top wallets hold?"]]) +
         warn("fundamentals can change", "Tokenomics, teams and rules can be altered, and regulation can arrive. Re-check your thesis every quarter."))

    quiz_page(mod, "Averages, Sentiment & Fundamentals",
              ["I check BTC against the weekly support band every Sunday.", "I know what the ribbon says on my trading time frame.", "I record the Fear & Greed value in my journal.", "I have a written thesis for each long-term coin."],
              [("Which two averages form the Bull Market Support Band?", "20-week SMA and 21-week EMA."),
               ("On which time frame is it read?", "Weekly."),
               ("Price is below the EMA ribbon. Bullish or bearish?", "Bearish."),
               ("Which indicator zone is extreme fear compared to?", "Oversold."),
               ("What is Bitcoin's maximum supply?", "21 million.")])


def m10():
    mod = "Module 10 · Alpha Websites"
    opener("10", "Module ten", "Alpha<br>Websites", "Free tools that show positioning, upcoming events and fresh on-chain action.",
           ["Coinglass: long/short ratio", "Open interest and funding", "CoinMarketCal: events before they happen", "DEX Screener: trending tokens, handled with care"],
           '"Information is only an edge when you know how to read it."', mod, "Module 10 · Alpha Websites", 107, False)

    page(tall(head("10.1 · Coinglass.com", "Long/short ratio") +
         lead("See how many accounts are positioned long and how many short across exchanges.") +
         p("Check it on both lower and higher time frames. It gives you the overall positioning mood of the derivatives market.") +
         table(["Observation", "What it can mean"], [["Very high share of longs", "Crowded long side: a drop can force many exits at once"],
                                                     ["Very high share of shorts", "Crowded short side: a rise can squeeze them"],
                                                     ["Balanced", "No positioning edge; rely on structure"]]) +
         pro("know what is counted", "A ratio by <b>accounts</b> differs from a ratio by <b>position size</b>, and exchanges calculate it differently. Every futures contract has both a long and a short; the ratio describes how they are distributed among traders.") +
         h2("10.2 · Open interest") +
         p("<b>Open interest (OI)</b> is the total number of derivative contracts that remain open. It measures how much leveraged money is at the table.") +
         rule("The course rules of thumb", ul("A large <b>positive</b> OI change on a bigger scale (for example <b>+4% to +7%</b>) raises the chance of a correction.",
                                              "A <b>negative</b> reading has often preceded a recovery, especially when shorts are building and can be squeezed.")), "Today's positioning reading"))

    page(tall(head("10.3 · The premium reading", "Open interest × price") +
         ok("Fact check", "OI is not simply \"inverse to the market\". A falling OI means positions are being <b>closed</b>. To see whether <b>shorts</b> are building, read OI together with price and the <b>funding rate</b>.") +
         table(["Price", "Open interest", "What is likely happening", "Implication"], [
             ["<b class='up'>Up</b>", "<b class='up'>Up</b>", "New positions, longs pressing", "Trend supported; watch for over-heating"],
             ["<b class='up'>Up</b>", "<b class='dn'>Down</b>", "Shorts closing (covering)", "Rally may fade once covering ends"],
             ["<b class='dn'>Down</b>", "<b class='up'>Up</b>", "New positions, shorts pressing", "Fuel for a short squeeze if price turns"],
             ["<b class='dn'>Down</b>", "<b class='dn'>Down</b>", "Longs closing or being liquidated", "Flush; a base may follow"]]) +
         h2("Funding rate in two lines") +
         g2(co("warn", "Strongly positive funding", "Longs pay shorts. The long side is crowded."),
            co("ok", "Negative funding", "Shorts pay longs. The short side is crowded and squeeze risk grows.")) +
         flow(("Price at HTF demand", "location"), ("OI flushed", "leverage reset"), ("Funding negative", "shorts crowded"), ("Structure turns", "trigger")) +
         dark("Putting it together", "A derivatives reading becomes powerful only at a level you had already marked. Positioning explains <b>fuel</b>; your levels explain <b>where it may ignite</b>."), "Three readings I logged this week"))

    page(head("10.4 · CoinMarketCal.com", "Trade the calendar, early") +
         lead("It lists upcoming news and events for individual coins: roadmap releases, main-net launches and more.") +
         steps(("Note today's date", "Example from the course: today is 29 October."), ("Scan the next 1 to 2 weeks", "Look for roadmap announcements, main-net launches, listings."),
               ("Check the chart", "Has price already run? If so, the news may be priced in."), ("Plan the exit before the event", "Many coins sell off once the announcement is live.")) +
         pro("verify and respect unlocks", "Confirm every event on the project's official channels, and check token-unlock schedules, which can add heavy supply on a known date.") +
         h2("10.5 · DEXScreener.com") +
         p("Meme coins often trend here, and many of the tokens you are looking for sit on <b>Ethereum</b> (and other chains). The course approach: quick in-and-out trades for <b>5% to 15%</b>.") +
         warn("this is the most dangerous corner of the market", "Honeypot contracts you cannot sell, liquidity pulls, huge taxes, copycat tokens and wallet-draining links are common."))

    page(tall(head("10.6 · Survival checklist", "Before you touch any DEX token") +
         checklist("Contract address verified from the project's official source (never from a reply or direct message)",
                   "Liquidity is meaningful relative to your trade, and locked or burned", "A sell has been shown to work for ordinary wallets; buy and sell tax understood",
                   "Top holders do not control a dangerous share of supply", "Ownership and mint permissions checked with a contract scanner",
                   "Wallet used is a separate burner with limited funds", "Slippage set deliberately, gas cost included in the profit target",
                   "I accept that this position can go to zero") +
         table(["Tool", "Question it answers", "Check"], [["Coinglass", "How is leverage positioned?", "Daily"], ["CoinMarketCal", "What is scheduled?", "Weekly"],
                                                          ["DEX Screener", "What is moving on-chain?", "Only with a plan"], ["alternative.me", "What is the mood?", "Daily"],
                                                          ["TradingView", "What does price say?", "Always first"]]) +
         rule("Your 10-minute morning routine", "Chart structure → BTC.D and DXY → Fear &amp; Greed → Coinglass positioning → today's events → levels and alerts → journal."), "Tokens I rejected, and why"))

    quiz_page(mod, "Alpha Websites",
              ["I know where to find long/short ratio, OI and funding.", "I read OI together with price.", "I check events two weeks ahead.", "I never connect my main wallet to unknown tokens."],
              [("What does open interest count?", "Derivative contracts that remain open."),
               ("Price down and OI up: what is likely?", "New shorts are pressing; potential squeeze fuel."),
               ("What does negative funding mean?", "Shorts pay longs; the short side is crowded."),
               ("What is CoinMarketCal used for?", "Finding upcoming coin events early.")])


def m11():
    mod = "Module 11 · Bonus: Secret Scalping"
    opener("11", "Bonus module", "The Secret<br>Scalping<br>Strategy", "One-minute execution with higher-time-frame permission, the 3-entry rule and a hard exit.",
           ["Setup: 1-minute chart, 12H BTC bias", "The 3-entry rule for longs and shorts", "QQE and Bollinger confirmation", "The safety protocol: leverage, fees and paper trades"],
           '"Quick in. Quick out. Never without a stop."', mod, "Module 11 · Bonus: Secret Scalping Strategy", 119)

    page(head("11.1 · The setup", "Permission first, trigger second") +
         warn("advanced and high risk", "Scalping on a 1-minute chart, especially with leverage, is among the fastest ways to lose money. Paper trade this module at least ten times (premium minimum: 50 logged trades) before risking anything.") +
         steps(("Use the 1-minute chart", "Rule one of the strategy."),
               ("Read the overall trend", "Open BTC/USD (Binance) on the 12H and decide: bullish or bearish. This applies to altcoins and majors."),
               ("Read RSI", "Oversold starts at 30. Overbought starts at 70. You will take three entries."),
               ("Long from oversold, short from overbought", "At support in OSZ the bounce odds rise; in OBZ at 70 and above the odds of a fall rise."),
               ("Confirm with Bollinger Bands and QQE", "Location and momentum must agree.")) +
         flow(("12H bias", "bull / bear"), ("1m RSI", "OSZ / OBZ"), ("Band tag", "lower / upper"), ("3 entries", "20-20-60"), ("Exit", "5-15% or stop")) +
         pro("bias filter", "Beginners should take <b>only longs when the 12H bias is bullish</b> and only shorts when it is bearish. Counter-trend scalps are for later, at half size."))

    full, ends = from_rsi([(8, 56), (6, 46), (6, 56), (9, 30), (6, 44), (8, 24), (6, 37), (10, 17), (17, 66)], start=112, seed=5)
    rs = rsi([x[3] for x in full])[18:]
    d = full[18:]
    i1, i2, i3 = ends[3], ends[5], ends[7]
    page(head("11.2 · Long side", "The 3-entry rule: LONG") +
         fig(candles(full, h=330, warm=18, rsi_panel=True, marks=[(i1, d[i1][3], "E1", UP), (i2, d[i2][3], "E2", UP), (i3, d[i3][3], "E3", UP)],
                     rsi_marks=[(i1, "E1", UP), (i2, "E2", UP), (i3, "E3", UP)]), "<b>Illustrative 1-minute sequence.</b> RSI is calculated from the candles shown.") +
         table(["Entry", "RSI trigger", "Size", "On $100"], [["Long 1", "at the 30 mark", "20%", "$20"], ["Long 2", "at the 24 mark", "20%", "$20"], ["Long 3", "between 16 and 18", "60%", "$60"]], mono=(2, 3)) +
         p("Retracements in the oversold zone are sometimes deep. Three entries put your average cost in the middle, and the biggest order sits where the stretch is greatest. The first entry may be taken in <b>spot or futures</b>.") +
         rule("Take profit", "Start booking profit between <b>5% and 15%</b> once the trade turns in your favour.") +
         ok("Fact check · what \"5-15%\" refers to", "A 5-15% move in the coin within minutes is rare on major assets. In futures this range normally refers to return on <b>margin</b> (ROE). Decide which one you mean before the trade."))

    full2, ends2 = from_rsi([(8, 44), (6, 54), (6, 45), (9, 70), (6, 58), (8, 80), (6, 66), (10, 93), (17, 36)], start=92, seed=9)
    rs2 = rsi([x[3] for x in full2])[18:]
    d2 = full2[18:]
    j1, j2, j3 = ends2[3], ends2[5], ends2[7]
    page(head("11.3 · Short side", "The 3-entry rule: SHORT") +
         fig(candles(full2, h=330, warm=18, rsi_panel=True, marks=[(j1, d2[j1][3], "S1", DOWN), (j2, d2[j2][3], "S2", DOWN), (j3, d2[j3][3], "S3", DOWN)],
                     rsi_marks=[(j1, "S1", DOWN), (j2, "S2", DOWN), (j3, "S3", DOWN)]), "<b>Illustrative 1-minute sequence.</b>") +
         table(["Entry", "RSI trigger", "Size", "On $100"], [["Short 1", "at 70", "20%", "$20"], ["Short 2", "at 80", "20%", "$20"], ["Short 3", "between 92 and 95", "60%", "$60"]], mono=(2, 3)) +
         rule("Mark the levels first", "Before applying the rule, mark your RSI levels. Entries are placed by plan, not by excitement.") +
         warn("shorting a squeeze", "A short has theoretically unlimited loss: price can keep rising while RSI stays pinned above 70. Later entries add exposure exactly when you are most wrong. A hard stop is not optional.") +
         pro("if a later entry never fills", "Trade what filled. If price turns after entry one, you hold 20% of planned size. <b>Never chase</b> to \"complete\" the position."))

    page(head("11.4 · The mathematics", "Where your stop goes decides your size") +
         lead("The original strategy defines entries and profit. This premium edition completes it with the third piece: invalidation.") +
         table(["", "Long example", "Short example"], [["Fills (20 / 20 / 60)", "100 · 97 · 93", "100 · 103 · 107"], ["Average price (all filled)", "95.12", "104.72"],
                                                       ["Stop (invalidation)", "91.00", "110.00"], ["Loss if stopped", "4.33% of position", "5.04% of position"],
                                                       ["Risk budget: 1% of $1,000", "$10", "$10"], ["Maximum total position", "$231", "$198"],
                                                       ["Orders (20 / 20 / 60)", "$46 · $46 · $139", "$40 · $40 · $119"]], mono=(1, 2)) +
         eq("total position = money you accept to lose ÷ (stop distance from average price)", "$10 ÷ 0.0433 ≈ $231") +
         rule("The order of work", ul("Choose the stop from structure: beyond the zone that proves you wrong.", "Compute the average price assuming <b>all three</b> entries fill.",
                                      "Size the total position so that the full stop costs your risk budget.", "Split into 20 / 20 / 60 and place the stop with the first order.")) +
         ok("Why this is powerful", "The worst case is known before you click. If only one or two entries fill and the stop is hit, you lose <b>less</b> than the budget.") +
         pro("minimum reward", "Check that the first target pays at least <b>1.5 times</b> the stop distance. If not, skip the trade."))

    bb = synth([(0, 100), (8, 104), (14, 99), (22, 103), (30, 101), (36, 109), (42, 105), (50, 116), (56, 106), (62, 108), (70, 99)], .75, 141)
    bc = [x[3] for x in bb]
    page(head("11.5 · Confirmation", "QQE MOD and Bollinger Bands") +
         g2(co("ok", "QQE for longs", "Look for red momentum fading as RSI reaches the extreme."), co("warn", "QQE for shorts", "When green bars start fading out, look for the short.")) +
         table(["Best entry zones (course)", "Action"], [["RSI above 88 · \"super overbought\"", "Short for a quick in-and-out scalp"], ["RSI around 16 or lower", "Long for a quick in-and-out scalp"], ["Profit margin", "Book 5% to 15% and close"]], cls="tight") +
         fig(candles(bb, h=232, warm=14, band=boll(bc), marks=[(36, 117, "upper band + OBZ", DOWN)]), "<b>Confluence:</b> price at the outer band while RSI is extreme.") +
         rule("The important rule", ul("<b>Long only</b> when price is at the <b>bottom</b> band <b>and</b> RSI is oversold.",
                                       "<b>Short only</b> when price is at the <b>top</b> band <b>and</b> RSI is overbought (88 to 90 or higher is the strongest).",
                                       "Use the 3-entry rule for the position.")))

    page(head("11.6 · Secrets of the Bollinger Band", "When not to scalp") +
         lead("Bands squeezing together signal coming volatility: price may wick violently above or below them.") +
         rule("The course instruction", ul("<b>Avoid</b> trading a coin while its bands are squeezed.", "Look for the <b>most volatile coins of the day</b>.",
                                           "Wait for the bands to <b>open</b>, then take your trades.")) +
         shot("p035_0", "<b>Bollinger Band squeeze followed by a heavy fall</b> (RUNE/USDT perpetual, 1 minute).", "126mm") +
         h2("Fees decide whether a scalp is real") +
         table(["Leverage", "Round-trip taker fee at 0.05% per side, as % of margin"], [["1×", "0.1%"], ["5×", "0.5%"], ["10×", "1.0%"], ["20×", "2.0%"], ["50×", "5.0%"]], mono=(1,), cls="tight") +
         p("Fee levels differ by exchange and account; check yours. Add funding and slippage, which grows in exactly the fast markets scalpers like."))

    page(head("11.7 · Safety protocol", "Leverage: the distance to zero") +
         fig(hbars([("2× leverage", 50, "≈ 50%", ""), ("3×", 33.3, "≈ 33%", ""), ("5×", 20, "≈ 20%", ""), ("10×", 10, "≈ 10%", ""), ("20×", 5, "≈ 5%", ""), ("50×", 2, "≈ 2%", ""), ("100×", 1, "≈ 1%", "")],
                   color=DOWN, row=33, label_w=130), "<b>Adverse price move that consumes the margin</b> of an isolated position, approximately 1 ÷ leverage. Real liquidation arrives sooner because of maintenance margin and fees.") +
         table(["Rule", "Premium standard"], [["Leverage", "3× or less while learning"], ["Margin mode", "Isolated, never your whole balance"], ["Stop-loss", "Placed with the first order, never moved further away"],
                                              ["Risk per scalp", "0.5% to 1% of account"], ["Daily stop", "2 losses or 2% down: platform closed"], ["News", "No scalps into major scheduled releases"]]) +
         h2("Paper-trade pass mark") +
         checklist("At least 10 paper trades (course minimum); 50 recommended", "Positive result after fees and slippage", "Every trade had a stop before entry", "Screenshots saved and reviewed"))

    quiz_page(mod, "Scalping",
              ["I check 12H BTC bias before the 1-minute chart.", "I can compute the average price of three entries.", "I set the stop before the first fill.", "I stop after my daily loss limit."],
              [("Which chart is used to execute and which to set bias?", "1-minute to execute; BTC 12H for bias."),
               ("Give the long entry RSI levels and sizes.", "30 (20%), 24 (20%), 16-18 (60%)."),
               ("Give the short entry RSI levels.", "70, 80 and 92-95."),
               ("What do you do when Bollinger Bands are squeezed?", "Avoid the coin and wait for the bands to open."),
               ("Roughly what adverse move wipes the margin at 20×?", "About 5%, in practice less.")])
