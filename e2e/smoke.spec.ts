import { expect, test } from '@playwright/test';
import { ROUTES } from '../src/routes.ts';

const HEADINGS: Record<string, string> = {
  '/': 'See for yourself how America adds up',
  '/your-share/': 'What would you make if America divided its income differently?',
  '/health-bill/': 'What does healthcare really cost?',
  '/story/': 'How America divides its income, and what your share would be if it were divided differently',
  '/explore/': 'Same size economy, divided another way',
  '/top/': 'Ten times smaller, again and again',
  '/taxes/': "Today's incomes, taxed another way",
  '/wealth/': 'What you own, divided another way',
  '/tradeoffs/': 'Would sharing more shrink the pie?',
  '/sources/': 'Where every number comes from',
  '/methods/': 'How Your Share calculates',
  '/about/': 'About Your Share',
};

for (const { path, title } of ROUTES) {
  test(`${path} loads`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(HEADINGS[path] ?? title);
  });
}

test('simple calculator answers income, years and division', async ({ page }) => {
  await page.goto('/your-share/');
  await page.getByLabel('Income per year, before taxes').fill('40,000');
  await expect(page.getByText(/instead of \$40,000/)).toBeVisible();
  await page.getByLabel('Income slider').fill('0');
  await expect(page.getByLabel('Income per year, before taxes')).toHaveValue('1,000');
  await page.getByLabel('Income per year, before taxes').fill('40,000');
  await expect(page.getByLabel('Income slider')).toHaveValue('39');
  await page.getByLabel('Years worked').fill('30');
  await expect(page.getByText('Change in income over 30 years (before taxes)')).toBeVisible();
  await expect(page.getByText("Change in wealth today if you'd saved 50% of it in the S&P 500")).toBeVisible();
  for (const name of ['Extra income per year', 'Total extra income', 'Extra wealth built up']) await expect(page.getByRole('heading', { name })).toBeVisible();
  await page.getByRole('radio', { name: /^America in 1963/ }).check();
  await page.getByLabel('Income per year, before taxes').fill('900,000');
  await expect(page.getByRole('heading', { name: 'Lost wealth' })).toBeVisible();
  await expect(page.getByText(/^Amount saved/)).toHaveCount(0);
  const summary = page.getByRole('region', { name: /If America divided its income the way it did in 1963, you would come out behind/ });
  await expect(summary.getByText(/less income every year/)).toBeVisible();
  await expect(summary.locator('.share-text')).not.toContainText('$');
  await summary.getByLabel('Include my number').check();
  await expect(summary.locator('.share-text')).toContainText(/I'd make \$[\d,]+ less a year/);
  await page.getByLabel('Income per year, before taxes').fill('40,000');
  await expect(page.getByText(/^Amount saved/)).toBeVisible();
  const inside = page.getByRole('region', { name: 'Inside the top 1%' });
  await inside.getByRole('radio', { name: 'Wealth' }).click();
  await expect(inside.getByRole('row', { name: /Billionaires.*735 people/ })).toBeVisible();
  await expect(inside.getByRole('row', { name: /\$44\.87 trillion.*34\.8% of all wealth.*28\.3% of all wealth/ })).toBeVisible();
  await page.getByRole('radio', { name: /Sweden today/ }).check();
  await expect(inside.getByRole('columnheader', { name: /Sweden today/ })).toBeVisible();
  await page.getByRole('radio', { name: /Make your own/ }).check();
  await expect(inside.getByText(/this shows today only/)).toBeVisible();
  await inside.getByRole('radio', { name: 'Income' }).click();
  const top = page.getByLabel('Top 1%', { exact: true });
  await page.getByLabel('Bottom 20%', { exact: true }).fill('200');
  await expect(top).toHaveValue('10');
  await expect(inside.getByRole('row', { name: /\$4\.83 trillion.*20\.7% of all income.*\$0\.23 trillion.*\$89,400 each.*1\.0% of all income/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your result: Your division' })).toBeVisible();
});

test('the home page leads to Your Share and back', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Calculate America');
  await page.getByRole('button', { name: '1963' }).click();
  await expect(page.getByRole('img', { name: /Share of income in 1963:.*Top 20% 51%/ })).toBeVisible();
  await page.getByRole('link', { name: 'Try Your Share' }).first().click();
  await expect(page).toHaveURL(/\/your-share\/$/);
  await expect(page).toHaveTitle('Your Share · Calculate America');
  await page.getByRole('link', { name: 'Calculate America' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('See for yourself how America adds up');
});

test('an old shared link still opens on its division', async ({ page }) => {
  await page.goto('/?split=SE');
  await expect(page).toHaveURL(/\/your-share\/\?split=SE$/);
  await expect(page.getByRole('radio', { name: /Sweden today/ })).toBeChecked();
});

test('a shared link opens on its division', async ({ page }) => {
  await page.goto('/your-share/?split=SE');
  await expect(page.getByRole('radio', { name: /Sweden today/ })).toBeChecked();
});

test('calculator returns a result', async ({ page }) => {
  await page.goto('/explore/');
  await page.getByLabel('Wages and salary').fill('60,000');
  await expect(page.getByRole('heading', { name: 'Your result' })).toBeVisible();
  await expect(page.getByLabel(/Difference per year/)).toBeVisible();
  await expect(page.getByText(/Higher than about/)).toBeVisible();
});

test('scenario state survives a reload', async ({ page }) => {
  await page.goto('/explore/?s=year&y=1980');
  await expect(page.getByLabel("Divide today's income like the US in")).toHaveValue('1980');
});

test('zoom grid opens the top 1%', async ({ page }) => {
  await page.goto('/top/');
  await page.getByRole('button', { name: /Zoom in to the top 1%/ }).click();
  await expect(page.getByText(/The top 1% of adults/)).toBeVisible();
});

test('tax page shows revenue and a personal result', async ({ page }) => {
  await page.goto('/taxes/');
  await page.getByLabel('Wages and salary').fill('80,000');
  await expect(page.getByRole('heading', { name: 'New revenue' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your income after taxes' })).toBeVisible();
});

test('wealth page ranks a net worth', async ({ page }) => {
  await page.goto('/wealth/');
  await page.getByLabel('What you own minus what you owe').fill('250,000');
  await expect(page.getByText(/Higher than about/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your wealth under this division' })).toBeVisible();
});

test('unknown paths show a not-found page', async ({ page }) => {
  await page.goto('/no-such-page/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});

test('health bill shows the full cost, who pays it, and savings with a range', async ({ page }) => {
  await page.goto('/health-bill/');
  await expect(page).toHaveTitle(/Your Health Bill/);
  const bill = page.getByTestId('bill'), free = page.getByTestId('free');
  await expect(page.getByText('how each one would affect your bottom line')).toBeVisible();
  await expect(bill).toHaveText('$16,667 a year');
  await page.getByRole('button', { name: 'Family of 4' }).first().click();
  await expect(bill).toHaveText('$66,668 a year');
  await expect(page.getByText('Four equal shares of all US health spending')).toBeVisible();
  // The first screen only ever shows everyone. Kinds of insurance come later, with the options.
  await expect(page.locator('.hb-first').getByRole('button')).toHaveText(['1 person', 'Family of 4']);
  const today = page.getByTestId('today');
  await expect(today).toContainText('$66,700 full cost');
  await page.getByRole('button', { name: 'Buying their own' }).click();
  await expect(today).toContainText('$27,400 full cost');
  await page.getByRole('button', { name: 'With job insurance' }).click();
  await expect(today).toContainText('$31,700 full cost');
  await expect(bill).toHaveText('$66,668 a year');
  // The tax skips the first $30,000 each and covers investments, and always sits next to what people pay now.
  const rate = page.getByTestId('rate'), pay = page.getByTestId('payfor');
  await expect(page.getByText('18.5% of our whole economy')).toBeVisible();
  await expect(rate).toContainText('14% of income above $30,000');
  await expect(pay.getByRole('row', { name: /^\$150,000/ })).toContainText('21%$31,7009%$12,800');
  await expect(pay.getByRole('row', { name: /^\$600,000/ })).toContainText('5%$31,70013%$76,600');
  const extra = page.getByTestId('extra'), more = page.getByRole('slider', { name: /Extra tax on investment income over \$250,000/ });
  const skip = page.getByRole('slider', { name: /keeps free/ });
  await expect(more).toHaveValue('10');
  await expect(extra).toContainText('14% + 10% = 24%');
  await expect(extra).toContainText('$1,000,000 a year from investments would pay about $212,600');
  await expect(extra).toContainText('raise about $26 billion a year and lower the main rate by about 0.3 points');
  await more.fill('0');
  await expect(extra).toHaveCount(0);
  await more.fill('10');
  await skip.fill('50000');
  await expect(rate).toContainText('19% of income above $50,000');
  await expect(free).toContainText('there\'s no new tax to pay');
  await page.getByRole('button', { name: 'Tax investment income too' }).click();
  await expect(rate).toContainText('22% of pay above $50,000');
  await expect(more).toHaveCount(0);
  await page.getByRole('button', { name: 'Tax investment income too' }).click();
  await expect(free).toContainText('$3.1 trillion a year, about $2.6 trillion less than today');
  await expect(page.getByTestId('plans')).toContainText('Based on what the Netherlands and Switzerland spend.');
  await page.getByRole('button', { name: /^University of Massachusetts/ }).click();
  await expect(rate).toContainText('28% of income above $50,000');
  await expect(page.getByTestId('plans')).toContainText('a choice of private or public plans');
  await page.getByRole('button', { name: /^The middle of all/ }).click();
  await expect(rate).toContainText('37% of income above $50,000');
  await expect(page.getByText("That's a high rate")).toBeVisible();
  await page.getByRole('button', { name: /Skip the first part/ }).click();
  await expect(rate).toContainText('17% of all income');
  await skip.fill('100000');
  await page.getByRole('button', { name: /^Urban Institute, broad plan/ }).click();
  await expect(free).toContainText('$6.9 trillion a year, about $1.2 trillion more than today');
  await page.getByRole('button', { name: 'Tax investment income too' }).click();
  await expect(rate).toContainText('Even taking all pay above $100,000');
  await expect(pay).toHaveCount(0);
  await expect(page.getByText('$5.7 trillion is what the whole US spent')).toBeVisible();
  await page.getByRole('button', { name: /^Urban Institute, broad plan/ }).click();
  await expect(free).toContainText('$6.9 trillion a year, about $1.2 trillion more than today');
  await expect(page.getByTestId('rate')).toContainText('Even taking all pay above $100,000');
  const gap = page.getByTestId('gap');
  await expect(gap).toContainText('$25,356 less per family of 4');
  await expect(gap).toContainText('$2.2 trillion less as a country');
  await page.getByRole('button', { name: '1 person' }).first().click();
  await expect(gap).toContainText('$6,339 less per person');
  await page.getByRole('button', { name: 'Japan' }).click();
  await expect(page.getByText('No data')).toBeVisible();
});
