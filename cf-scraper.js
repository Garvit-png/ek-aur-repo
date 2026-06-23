import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import express from 'express';
import cors from 'cors';

// Apply stealth plugin to bypass Cloudflare bot detection
puppeteer.use(StealthPlugin());

// In-memory cache: { handle: { solved: number, fetchedAt: number } }
const cache = {};
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

async function scrapeCF(handle) {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-blink-features=AutomationControlled',
      ],
    });
    const page = await browser.newPage();

    // Set a realistic viewport
    await page.setViewport({ width: 1366, height: 768 });

    // Navigate to profile
    console.log(`[CF-Scraper] Navigating to profile: ${handle}`);
    await page.goto(`https://codeforces.com/profile/${handle}`, {
      waitUntil: 'networkidle2',
      timeout: 45000,
    });

    // Wait a bit for Cloudflare challenge to resolve
    await new Promise(r => setTimeout(r, 3000));

    // Check if we're on a Cloudflare challenge page
    const pageTitle = await page.title();
    console.log(`[CF-Scraper] Page title: "${pageTitle}"`);

    if (pageTitle.includes('Just a moment') || pageTitle.includes('Attention Required')) {
      // We hit a Cloudflare challenge — wait longer for it to resolve
      console.log('[CF-Scraper] Cloudflare challenge detected, waiting...');
      await page.waitForFunction(
        () => !document.title.includes('Just a moment'),
        { timeout: 30000 }
      );
      // Additional wait after challenge resolves
      await new Promise(r => setTimeout(r, 2000));
    }

    // Wait for the counter value element to appear
    await page.waitForSelector('._UserActivityFrame_counterValue', {
      timeout: 15000,
    });

    // Extract the solved count
    const count = await page.evaluate(() => {
      const el = document.querySelector('._UserActivityFrame_counterValue');
      if (!el) return null;
      const text = el.textContent.trim();
      const match = text.match(/(\d+)/);
      return match ? parseInt(match[1], 10) : null;
    });

    console.log(`[CF-Scraper] Extracted count for ${handle}: ${count}`);
    return count;
  } catch (err) {
    console.error(`[CF-Scraper] Scrape error for ${handle}:`, err.message);
    return null;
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

  const solved = await scrapeCF(handle);
  if (solved !== null && solved !== undefined) {
    cache[handle.toLowerCase()] = { solved, fetchedAt: Date.now() };
    console.log(`[CF-Scraper] Success! ${handle}: ${solved} problems solved`);
    res.json({ solved, cached: false });
  } else {
    console.error(`[CF-Scraper] Failed to get count for ${handle}`);
    res.status(500).json({ error: 'Could not scrape solved count — Cloudflare may have blocked' });
  }
});

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`\n🚀 CF Scraper proxy running on http://localhost:${PORT}`);
  console.log(`   Try: http://localhost:${PORT}/api/cf/garvit_gandhi`);
  console.log(`   Health: http://localhost:${PORT}/health\n`);
});
