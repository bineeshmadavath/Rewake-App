import puppeteer from 'puppeteer-core';

const [url, out, selector, width = '1440'] = process.argv.slice(2);

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1'],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: Number(width), height: 1200 });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });
  const el = await page.waitForSelector(selector, { timeout: 30000 });
  await el.scrollIntoView();
  await new Promise((r) => setTimeout(r, 1800));
  await el.screenshot({ path: out });
  console.log('saved', out);
} finally {
  await browser.close();
}
