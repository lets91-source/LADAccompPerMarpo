const https = require('https');

const SPREADSHEET_ID = '176xL0Hn-y1LeTyPwa7TVDCrm0vQNd5Tj_Vq9E782ZmE';

// Fetch Google Sheets /export?format=csv (ALWAYS ignores active Google Sheets Basic Filters!)
function fetchHttpsText(targetUrl, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    const req = https.get(targetUrl, {
      headers: { 'User-Agent': 'DAR-Region8-Dashboard/1.0' }
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirectsLeft > 0) {
        const nextUrl = new URL(res.headers.location, targetUrl).toString();
        res.resume();
        fetchHttpsText(nextUrl, redirectsLeft - 1).then(resolve, reject);
        return;
      }
      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error(`Google Sheets returned HTTP ${res.statusCode}`));
        return;
      }
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        if (/^\s*<!doctype html/i.test(text) || /<html/i.test(text.slice(0, 300))) {
          reject(new Error('Google Sheet requires public Viewer link access.'));
          return;
        }
        resolve(text);
      });
    });
    req.on('error', reject);
    req.setTimeout(15000, () => req.destroy(new Error('Timeout fetching Google Sheet CSV export.')));
  });
}

module.exports = async function handler(req, res) {
  const gid = String((req.query && req.query.gid) || '').trim();
  if (!/^\d+$/.test(gid)) {
    res.status(400).json({ error: 'Invalid gid parameter' });
    return;
  }

  const exportUrl = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${gid}`;
  try {
    const csv = await fetchHttpsText(exportUrl);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.status(200).send(csv);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
};
