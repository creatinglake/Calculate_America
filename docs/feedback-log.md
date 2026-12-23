# Adam's feedback log

Decisions and feedback from Adam, newest first. Items marked LATER are to revisit once the build is complete (Adam, 2026-10-21: "maybe we should just finish building it and then we can iterate from there").


## 2026-12-23: Your Health Bill goes live

- Adam asked to put it on the site at /your-health-bill/, add it to the navigation, and show it as available on the home page.
- Your Health Bill has the same share buttons as Your Share, near the end of the page.
- Each tool has its own link preview: title, short text and picture (`scripts/route-pages.ts`).
- The home page credits James as methods advisor for Your Share, since the credit was about that tool.

## 2026-12-23: healthcare draft 3, much simpler

- Each of the four ways shows its savings a person or family and for the country, on the same bar scale, halfway to the countries it's modeled on. A gold label says it covers everyone, with or without a job.
- Copays: Adam favors small ones, to discourage visits people don't need. The card says so, and says they can also make people skip care they need.
- The tax rate and what the example household pays stay on screen while the slider moves. No "from X% to Y%" sentence, since both numbers moved. The wealthy choice shows dollars saved instead.
- Only two sizes, 1 person or a family of 4. The kinds of insurance, "use your own numbers", the list of scenarios and the sections on the studies are gone.
- One savings figure: get halfway to what the six other countries spend, called a goal and not a prediction. The page names only the 2026 Yale study as close support. One sentence above the sources gives the range of other US studies.
- The history section is now "How we pulled away from other countries", because it shows that the gap grew, not why.
- The tax slider and the choice for the wealthy stay, next to one labeled example household.
- The version before this is kept at the git tag `health-before-simplify`.

## 2026-12-23: healthcare draft 2, full cost to society

- Taxes on the wealthy are one bundle, not separate sliders: nothing extra, some, or a lot, with a short note always in view saying what it would take. Built with the Yale Budget Lab's tool, which scores the pieces together. It replaces the extra investment tax slider below (kept at the git tag `health-extra-investment-slider`) and the switch for taxing investment income, which is now always on.
- Extra tax on investment income over $250,000 a year: starts at 10 points, slider from 0 to 20, always called extra, with the full rate under it. The model now counts people selling fewer investments when the tax goes up (peak total rate 42.5%, the middle of Agersnap and Zidar's 38% to 47%), for the main tax on investments too.
- Paying for it: the new tax skips the first $30,000 by default (Adam first said $50,000, then chose $30,000 with the slider kept), covers investment income too, and always sits next to what people pay now, as a share of pay. The page says who would pay more and that employers pay most of today's premium.
- The opening shows only everyone in the US, for 1 person or a family of 4. Kinds of insurance there skew the cost to society. They stay only above the four options, to show a household's bottom line.
- Besides other countries, compare with what the studies say we could achieve, as scenarios. Built as a list to pick from: other countries' spending, six study results, and the middle of them all. The four options follow the pick.
- Added Yale's 2026 update (19.7% less, not yet peer reviewed). It moves the middle of the studies from 3.8% more to about no change. The private plan option now uses Urban Institute's universal coverage plans instead of a borrowed Medicare for All range.
- The options said a system like the Netherlands and Switzerland would cost more, while the comparison above said those countries spend far less. The first used Medicare for All studies, the second used actual spending. Each option now opens on what the countries it is modeled on spend, with the US studies one tap away. A national saving must agree between the two sections.
- Show the total cost of the whole US system, and spell out how much less other countries spend: per person or per family of 4, and for the whole country. The four options show the national change too.
- Open the tool with an introduction: see what we pay now, what we might pay with other systems, and how it affects your bottom line.
- Buying your own insurance looked misleadingly cheap. The draft showed only what people pay after the tax credit there, but the worker's and the employer's money for job insurance.
- Always show the full cost to society, per person or for a family of 4, and show who pays which part. A subsidy must never make the cost look lower.
- Adam asked whether a family of 4 costs $66,700 or $27,400. Both are right but measure different things, so the national number is now labeled "Four equal shares of all US health spending" and points to the typical family's cost.
- The choice says "Family of 4", not "My family of 4".
- Progressive funding: at least a switch to skip the first part of each worker's pay, and people can set the amount, up to $100,000. Keep it simple. Built as a switch and slider that show the rate needed to raise the same money.

## 2026-12-23: first healthcare draft (working name: Your Health Bill)

- Adam agreed with the proposal and asked for the first three pieces, to see how it's coming along.
- Address how many people lose their insurance because of a major illness, and then can't get care. No national count was found, so the page says so and shows four partial studies.
- Compare each system with today's, including how much each household would save. Show one number, the middle of the studies' range, with the range in small text.
- Built at /health-bill/ on the `healthcare-tool` branch. Not linked from the site and not live.

## 2026-12-22 (healthcare tool)
- **Next tool: healthcare.** Adam wants a plan before anything is built. It should show US spending per person, life expectancy and outcomes against other countries; insurance overhead against a government program; Medicare for All studies from the left and the right (Heritage named); how other countries do it and what the US could adopt (little or no copay, a very low yearly limit); history of spending; people without coverage.
- The first thing people touch must be at least as simple as Your Share, not wonky, with detail behind it.
- **Name open.** Adam floated "Our Health" and "Healthcare 2.0". Proposed: "Your Health Bill". Not decided.
- Proposal: https://claude.ai/artifact/8krLR9hk4Jr4fqQ4Vhrz3S

## 2026-12-22
- Changed the GoDaddy records; the site went live at calculateamerica.com on 2026-12-23.
- Said yes to building the home page and moving the site. calculateamerica.us turned out not to be registered; Adam confirmed calculateamerica.com. The address is one line in `src/site.ts`.
- Home page: good overall but too much like a plain app site. Wants it more personal and warm, dislikes the vivid purple, and wants a Calculate America icon that differs from Your Share's pie. Unsure about a flag calculator. Second version: kitchen table drawing, red, blue and wheat.
- Wants a Calculate America home page in light mode: purpose, a big "Try Your Share" button, Your Share in the navigation, and a note that healthcare economics is next. First proposal: `docs/mockups/home.html`.
- Icon chosen for Calculate America: the calculator keys. Your Share keeps its own look, pie icon and purple colors. Trade-offs page stays up. Mentions of James in the repository can stay.
- Trade-offs page goes on the site. No notes on any page about James or Adam reviewing things, and no mention of James except as methods advisor (credit on About). The empty "The case" page is gone too.
- Remove the "income and wealth over time" chart; the summary ends the page.
- Name decided: Your Share. Asked to put the simple version live. The trade-offs draft stays unlinked until James checks its sources.
- "Amount saved" makes no sense for a loss. For a loss there's no slider: it shows the whole loss, as if all of it had been invested.
- Don't end on the line chart. End on a summary of extra income per year and wealth, worded differently for a gain and a loss, with sharing.
- Headline numbers bar: wondered if it should follow people through the whole page. Trying it, hidden while the result or summary is on screen.
- Growth effects stay out of the calculator: it depends on the policies, and taxing the rich isn't assumed. The trade-offs page now says so and covers more equal paychecks.
- Note under years worked: say it's based on a typical 1% raise over a working life.
- Income slider: start at $1,000 and round to the nearest $1,000. Savings slider: label it "Amount saved", 0% to 100%.
- Top 1% table: column titles bigger and colored. The wealth view should compare today with the chosen split, like income does (done for 1963, 1980, Sweden and equal; custom sliders only divide income).
- Years worked kept today's place in line for every past year, but most people start lower and climb. Adam chose to build in a typical climb (1% a year faster than everyone else). An optional "what did you make when you started?" box could come later.
- Every section needs a very short colored title that says what the number is at a glance (extra income per year, wealth built up). The full sentence stays underneath.
- Comparison tables must show the same things in the same units for today and the chosen division: total money, percent of all income, and what each person makes.
- Income: a slider as well as a box to type in. Explain what "a couple's income" does, since the changing result was confusing.
- The top 1% section "needs work visually". Now a table: top 1%, 0.1%, 0.01% and billionaires, with each group's total and per-person amount, beside a typical adult, for wealth and income.
- The wealth card should start at 50% of the extra income invested, not 10%. The slider stays.
- "Make your own": 20% should sit at the same place on every slider, and "Rest of the top 20%" maxing out at 19% was confusing. All sliders now share one scale with an "equal" mark at 20%, and there is a full "Top 20%" slider with the top 1% inside it.
- **Name:** considering "Your Share" instead of "Fair Share", because "fair" implies a judgment, with a pie icon instead of bars. Trying both on the branch; not yet decided.
- **Trade-offs page:** wants an honest write-up of the deadweight losses of redistribution, how more equal countries have grown, and top tax rates through US history, for people who want to dig deeper (not on the front page). Drafted at `/tradeoffs/` for Adam and James to review.
- **Too complicated.** Adam wants one place to type income and years worked, try different divisions, and see the extra income this year and the income and wealth built up over the years worked. Done as the new `/` page; the detailed pages stay, linked from the footer.
- It brings back from the prototype: columns by fifth with the top 1% inside the top 20%, years worked, and the yearly difference up front.
- Animate the graphs when choices change, and match each graph to what the data supports. Show the top 0.1% and 0.01% inside the top 1% in a way a first-time viewer understands. Done as "Zoom in on the top 1%".
- "Make your own" was confusing: every slider moved, the top 1% got stuck at about 4 to 9%, and fully equal couldn't be reached. Now raising a group takes from the top 1% first and everything down to fully equal works.
- The boxes under the result should say what they are: "Change in income over 20 years", and the same for wealth.
- Wealth card: use a rough S&P 500 return instead of 3%, no year-by-year history. Done with 7% a year after inflation (Damodaran, NYU Stern: 10.0% before inflation, 1928 to 2025). Adam settled on 7% and wants no inflation wording on the card; that note lives in the method text. The income box says "before taxes".
- Likes the one-page feel. Asked that it work well on mobile.
- The site should end up at calculateamerica.us. Wealth and income come first; other topics (such as Medicare for All) later.

## 2026-10-21 (after launch decision)
- **Keep the old prototype** live at calculateamerica.com for comparison while refining; new site at fairshare.calculateamerica.com.
- LATER: Adam likes several things about the original app (legacy/, live at calculateamerica.com) and wants them considered in the iteration pass:
  - The income distribution depicted as **blocks by quintile** (bottom 20%, next 20%, …), with **the top 1% nested inside the top 20%**: "compelling and easy to understand." Compare with the current six-group bars (bottom 50 / middle 40 / upper 9 / top 1% split three ways).
  - The **annual difference for the person highlighted** prominently.
  - Review the rest of the legacy Dashboard for other elements worth bringing back.

## 2026-10-21
- **Design:** direction D (Studio). Theme default follows the system setting; with no system preference, dark. In light mode use a darker purple for buttons and accents instead of D's brighter indigo.
- LATER: Income-at-each-percentile chart: the bottom 90% taking a quarter of the width "feels wrong", not proportional; the equal-width bands read oddly. Revisit the stretched axis (proportional option, or a different way to show the top).
- LATER: Wealth vs income: wants the site to get across how much more wealth accumulation happens (or doesn't) over years worked. The plan's wealth mode (Phase 7) has the income-to-wealth link (save rate s, return r); check it delivers this, and consider surfacing it on the calculator.
- Round-one mockups A–C rejected; of those, B (Ledger) disliked least. Asked for the old Fair Share prototype's feel, good visualizations, clear boundaries and contrast between tables and interactive parts, not techy and not governmental, cues from mosaic.social with different colors.
