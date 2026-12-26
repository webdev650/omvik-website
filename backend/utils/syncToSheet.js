/**
 * Non-blocking helper to forward saved leads and property registrations
 * to the Google Apps Script Web App webhook (SHEET_WEBHOOK_URL).
 */
async function syncToSheet(payload) {
  const webhookUrl = process.env.SHEET_WEBHOOK_URL;
  if (!webhookUrl) {
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(`Google Sheet sync failed with status ${response.status}`);
    }
  } catch (error) {
    console.error('Google Sheet sync error:', error.message || error);
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = syncToSheet;
