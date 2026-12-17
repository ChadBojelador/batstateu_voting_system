// End-to-end run of the whole voting flow in a real browser.
// Usage: npm run build && npm run test:e2e
// Set SCREENSHOTS=1 to also save a PNG of each screen to ../docs/prototype/screenshots.
// First time on a new machine: npx playwright install chromium
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url));
const shotsDir = resolve(here, '../../docs/prototype/screenshots');
const PORT = 4179;
const BASE = `http://localhost:${PORT}/`;
const SHOTS = process.env.SCREENSHOTS === '1';

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
  cwd: resolve(here, '..'),
  stdio: 'ignore',
});

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(BASE)).ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('vite preview did not start');
}

let failed = 0;

/** Waits up to 3 s for the element, so checks never race a route change. */
async function seen(locator) {
  try {
    await locator.waitFor({ state: 'visible', timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

function check(name, ok) {
  console.log(`${ok ? '✓' : '✗'} ${name}`);
  if (!ok) failed++;
}

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
try {
  await waitForServer();
  const page = await browser.newPage({ viewport: { width: 520, height: 920 }, deviceScaleFactor: 2 });
  if (SHOTS) mkdirSync(shotsDir, { recursive: true });
  const shot = async (name) => {
    if (SHOTS) await page.locator('.phone').screenshot({ path: `${shotsDir}/${name}.png` });
  };

  await page.goto(BASE);
  await shot('01-sign-in');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  check('sign in opens home', await seen(page.getByRole('heading', { name: 'Juan Santos' })));
  await shot('02-home');

  await page.getByRole('link', { name: /Vote now/ }).click();
  await page.getByRole('button', { name: '1', exact: true }).click();
  await page.getByRole('button', { name: '2', exact: true }).click();
  await page.getByRole('button', { name: '3', exact: true }).click();
  await page.getByRole('button', { name: '4', exact: true }).click();
  await page.getByRole('button', { name: '5', exact: true }).click();
  await page.getByRole('button', { name: '6', exact: true }).click();
  await page.getByRole('button', { name: 'Continue to ballot' }).click();
  check('wrong code is refused', await seen(page.getByRole('alert')));
  await page.getByRole('button', { name: /From Mail/ }).click();
  await shot('03-verify');
  await page.getByRole('button', { name: 'Continue to ballot' }).click();
  check('right code opens the ballot', await seen(page.getByRole('heading', { name: 'President' })));

  check('Next is disabled before a pick', await page.getByRole('button', { name: /^Next/ }).isDisabled());
  await page.getByRole('radio', { name: /Mara Villanueva/ }).click();
  await shot('04-ballot');
  await page.getByRole('link', { name: 'Platform' }).first().click();
  check('platform sheet opens', await seen(page.getByRole('dialog')));
  await shot('05-platform');
  await page.getByRole('button', { name: 'Choose Mara' }).click();

  // Positions 1-4 are chosen; position 3 (Secretary) is an abstain.
  await page.getByRole('button', { name: /^Next/ }).click();
  await page.getByRole('radio', { name: /Paolo Reyes/ }).click();
  await page.getByRole('button', { name: /^Next/ }).click();
  await page.getByRole('radio', { name: /abstain/ }).click();
  await page.getByRole('button', { name: /^Next/ }).click();
  await page.getByRole('radio', { name: /Lea Mendoza/ }).click();
  await page.getByRole('button', { name: /^Next/ }).click();
  await page.getByRole('radio', { name: /Jomar Castillo/ }).click();
  await page.getByRole('button', { name: 'Review ballot' }).click();
  check('review lists the abstain', await seen(page.getByText('Abstain', { exact: true })));
  await shot('06-review');

  // A quick tap must not submit.
  const hold = page.getByRole('button', { name: /Hold to submit/ });
  await hold.click();
  check('a quick tap does not submit', await seen(page.getByRole('heading', { name: 'Review your ballot' })));
  // Press and hold for longer than 1 second.
  const box = await hold.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(1300);
  await page.mouse.up();
  await page.getByRole('heading', { name: 'You voted!' }).waitFor();
  const receipt = await page.locator('.pass__code p').innerText();
  check('receipt code has the right shape', /^[A-Z2-9]{3}-[A-Z2-9]{3}-[A-Z2-9]{3}$/.test(receipt));
  check('receipt shows no candidate names', !(await page.locator('.pass').innerText()).includes('Villanueva'));
  await shot('07-receipt');

  await page.getByRole('link', { name: 'Done' }).click();
  check('done shows already voted', await seen(page.getByRole('heading', { name: 'You already voted' })));
  await shot('08-already-voted');
  await page.goto(`${BASE}#/verify`);
  check('going back to vote again is blocked', await seen(page.getByRole('heading', { name: 'You already voted' })));

  await page.goto(`${BASE}#/not-open`);
  await shot('09-not-open');
  await page.goto(`${BASE}#/results`);
  check('results show the winner', await seen(page.getByText('WINNER', { exact: true })));
  await shot('10-results');
} finally {
  await browser.close();
  server.kill();
}

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
