// Renders tools/og-share.html to assets/img/og-share.jpg (needs a local server on :8766).
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('http://localhost:8766/tools/og-share.html', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
  await p.screenshot({ path: 'assets/img/og-share.jpg', type: 'jpeg', quality: 86 }); await b.close();
})();
