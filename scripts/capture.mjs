import puppeteer from 'puppeteer-core';

const [url, out, width = '1440', height = '2400', waitSel = 'h1'] = process.argv.slice(2);

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1'],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: Number(width), height: Number(height) });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });
  await page.waitForSelector(waitSel, { timeout: 30000 });
  // settle entrance animations and font swaps
  await new Promise((r) => setTimeout(r, 1600));
  await page.screenshot({ path: out });
  console.log('saved', out);
} finally {
  await browser.close();
}
