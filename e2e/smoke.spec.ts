import { expect, test } from '@playwright/test';
import { ROUTES } from '../src/routes.ts';

const HEADINGS: Record<string, string> = {
  '/': 'See for yourself how America adds up',
  '/your-share/': 'What would you make if America divided its income differently?',
  '/your-health-bill/': 'What does healthcare really cost?',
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

test('the home page leads to Your Health Bill, and the two tools link to each other', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main')).not.toContainText(/coming next/i);
  await page.getByRole('link', { name: 'Try Your Health Bill' }).first().click();
  await expect(page).toHaveURL(/\/your-health-bill\/$/);
  await expect(page).toHaveTitle('Your Health Bill · Calculate America');
  await page.getByRole('navigation').getByRole('link', { name: 'Your Share' }).click();
  await expect(page).toHaveURL(/\/your-share\/$/);
  await page.getByRole('navigation').getByRole('link', { name: 'Your Health Bill' }).click();
  await expect(page).toHaveURL(/\/your-health-bill\/$/);
});

test('Your Health Bill can be shared', async ({ page }) => {
  await page.goto('/your-health-bill/');
  const share = page.locator('#share'), at = encodeURIComponent('https://calculateamerica.com/your-health-bill/');
  await expect(share).toContainText('about $16,700 per person');
  await expect(share.getByRole('button', { name: 'Copy link' })).toBeVisible();
  for (const name of ['Facebook', 'X', 'Bluesky', 'LinkedIn', 'WhatsApp']) expect(decodeURIComponent((await share.getByRole('link', { name, exact: true }).getAttribute('href'))!)).toContain(decodeURIComponent(at));
});

test('each tool has its own link preview', async ({ request }) => {
  for (const [path, title, image] of [['/', 'See for yourself how America adds up', 'share-home'], ['/your-share/', 'Your Share: what would you make?', 'share-your-share'], ['/your-health-bill/', 'Your Health Bill: what would you pay?', 'share-health']] as const) {
    const html = await (await request.get(path)).text();
    expect(html).toContain(`property="og:title" content="${title}"`);
    expect(html).toContain(`property="og:url" content="https://calculateamerica.com${path}"`);
    expect(html).toContain(`property="og:image" content="https://calculateamerica.com/${image}.png"`);
    expect((await request.get(`/${image}.png`)).status()).toBe(200);
  }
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

test('health bill shows the full cost, one savings goal, and the tax next to what people pay now', async ({ page }) => {
  await page.goto('/your-health-bill/');
  await expect(page).toHaveTitle(/Your Health Bill/);
  const bill = page.getByTestId('bill'), goal = page.getByTestId('goal'), example = page.getByTestId('example'), wealthy = page.getByTestId('wealthy');
  await expect(bill).toHaveText('$16,667 a year');
  await expect(goal).toContainText('$3,400 per person');
  await expect(example).toContainText('One person with job insurance, $75,000 pay');
  await expect(example).toContainText('18%new tax on income above $30,000');
  // One choice of size, and every label follows it.
  await page.getByRole('button', { name: 'Family of 4' }).first().click();
  await expect(bill).toHaveText('$66,668 a year');
  await expect(page.getByText('Four equal shares of all US health spending')).toBeVisible();
  await expect(goal).toContainText('$13,700 per family of 4');
  await expect(goal).toContainText('$1.2 trillion as a country');
  await expect(goal).toContainText('And everyone would be covered.');
  await expect(goal).toContainText('Halfway is a goal, not a prediction.');
  await expect(page.locator('main')).not.toContainText('per person, every year');
  for (const gone of ['Buying their own', 'On Medicare', 'Uninsured', 'Use your own numbers']) await expect(page.getByText(gone, { exact: true })).toHaveCount(0);
  // The new tax always sits next to what the example household pays now.
  await expect(example).toContainText('Family of 4 with job insurance, $150,000 pay');
  await expect(example).toContainText('$31,700');
  await expect(example).toContainText('$16,600');
  await expect(example).toContainText('$15,100 less a year');
  // Each way to do it shows what it could save, a person or a family at a time and nationwide.
  const option = page.getByTestId('option');
  await expect(option).toHaveCount(4);
  await expect(option.nth(0)).toContainText('Save $15,500 a yearper family of 4, and $1.3 trillion for the whole country');
  await expect(option.nth(1)).toContainText('Save $13,700 a yearper family of 4, and $1.2 trillion for the whole country');
  await expect(option.nth(2)).toContainText('Save $11,200 a yearper family of 4, and $950 billion for the whole country');
  await expect(option.nth(3)).toContainText('About $0 saved');
  await expect(page.getByText('Covers everyone, with or without a job')).toHaveCount(3);
  await expect(wealthy).toContainText('a 1% yearly tax on fortunes over $50 million');
  await expect(wealthy).toContainText('about $270 billion a year. It saves this family $2,800 a year compared with nothing extra.');
  await page.getByText("What's in this?").click();
  await expect(wealthy.getByRole('listitem')).toHaveCount(5);
  await page.getByRole('button', { name: 'A lot', exact: true }).click();
  await expect(example).toContainText('$14,200');
  await page.getByRole('button', { name: 'Nothing extra' }).click();
  await expect(example).toContainText('$19,400');
  await expect(wealthy).not.toContainText('billion');
  // The result stays on screen while the slider is in use.
  const slider = page.getByRole('slider', { name: /keeps free/ });
  await slider.fill('70000');
  await expect(slider).toBeInViewport();
  await expect(example.getByText('38%')).toBeInViewport();
  await expect(page.getByRole('heading', { name: 'How we pulled away from other countries' })).toBeVisible();
  await expect(page.getByText('$5.7 trillion is what the whole US spent')).toBeVisible();
  const gap = page.getByTestId('gap');
  await expect(gap).toContainText('$25,356 less per family of 4');
  await expect(gap).toContainText('$2.2 trillion less as a country');
  await page.getByRole('button', { name: '1 person' }).first().click();
  await expect(gap).toContainText('$6,339 less per person');
  await page.getByRole('button', { name: 'Japan' }).click();
  await expect(page.getByText('No data')).toBeVisible();
});
