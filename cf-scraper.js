import puppeteer from 'puppeteer';
import express from 'express';
import cors from 'cors';

// In-memory cache: { handle: { solved: number, fetchedAt: number } }
const cache = {};
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

async function scrapeCF(handle) {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();
    await page.setUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
    );

    // Navigate to profile; wait for DOM content
    await page.goto(`https://codeforces.com/profile/${handle}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });

    // Wait for the counter value element to appear (up to 15s)
    await page.waitForSelector('._UserActivityFrame_counterValue', {
      timeout: 15000,
    });

    // Extract the solved count from the first counter (which is the "problems solved" number)
    const count = await page.evaluate(() => {
      const el = document.querySelector('._UserActivityFrame_counterValue');
      if (!el) return null;
      // Text might be like "126 problems" — grab just the number
      const text = el.textContent.trim();
      const match = text.match(/(\d+)/);
      return match ? parseInt(match[1], 10) : null;
    });

    return count;
  } finally {
    if (browser) await browser.close();
  }
}

const app = express();
app.use(cors());

app.get('/api/cf/:handle', async (req, res) => {
  const handle = req.params.handle;
  console.log(`[CF-Scraper] Request for handle: ${handle}`);

  // Check cache
  const cached = cache[handle.toLowerCase()];
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    console.log(`[CF-Scraper] Cache hit for ${handle}: ${cached.solved}`);
    return res.json({ solved: cached.solved, cached: true });
  }

  try {
    const solved = await scrapeCF(handle);
    if (solved !== null && solved !== undefined) {
      // Cache result
      cache[handle.toLowerCase()] = { solved, fetchedAt: Date.now() };
      console.log(`[CF-Scraper] Scraped ${handle}: ${solved} problems solved`);
      res.json({ solved, cached: false });
    } else {
      console.error(`[CF-Scraper] Could not parse solved count for ${handle}`);
      res.status(404).json({ error: 'Could not find solved count on profile page' });
    }
  } catch (e) {
    console.error(`[CF-Scraper] Error scraping ${handle}:`, e.message);
    res.status(500).json({ error: e.message });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`\n🚀 CF Scraper proxy running on http://localhost:${PORT}`);
  console.log(`   Try: http://localhost:${PORT}/api/cf/garvit_gandhi\n`);
});
