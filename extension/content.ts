interface ScanResult {
  riskScore: number;
  verdict: string;
  reasons?: string[];
}

const currentUrl = window.location.href;

chrome.storage.local.get([currentUrl], (result) => {
  const data = result[currentUrl] as ScanResult | undefined;
  if (data && data.riskScore >= 70) {
    displayBlockerPage(data.riskScore, data.verdict, data.reasons || []);
  }
});

chrome.runtime.onMessage.addListener((message) => {
  if (message.action === 'block' && message.data) {
    const data = message.data as ScanResult;
    displayBlockerPage(data.riskScore, data.verdict, data.reasons || []);
  }
});

function displayBlockerPage(score: number, verdict: string, reasons: string[]) {
  if (document.getElementById('smart-scam-detect-overlay')) return;

  const overlay = document.createElement('div');
  overlay.id = 'smart-scam-detect-overlay';
  overlay.style.position = 'fixed';
  overlay.style.top = '0';
  overlay.style.left = '0';
  overlay.style.width = '100vw';
  overlay.style.height = '100vh';
  overlay.style.backgroundColor = '#020617';
  overlay.style.color = '#ef4444';
  overlay.style.zIndex = '9999999';
  overlay.style.display = 'flex';
  overlay.style.flexDirection = 'column';
  overlay.style.justifyContent = 'center';
  overlay.style.alignItems = 'center';
  overlay.style.fontFamily = 'system-ui, sans-serif';
  overlay.style.padding = '32px';
  overlay.style.boxSizing = 'border-box';
  overlay.style.textAlign = 'center';

  const listItems = reasons.map(r => `<li style="margin-bottom: 6px;">${r}</li>`).join('');

  overlay.innerHTML = `
    <div style="max-width: 600px; display: flex; flex-direction: column; align-items: center;">
      <span style="font-size: 64px; margin-bottom: 16px;">🚨</span>
      <h1 style="font-size: 36px; font-weight: 900; margin: 0 0 16px 0; color: #ef4444; letter-spacing: -0.5px;">Website Access Blocked</h1>
      <p style="font-size: 16px; color: #94a3b8; line-height: 1.6; margin: 0 0 24px 0;">
        SmartScamDetect Phishing Shield has flagged this domain as <strong>${verdict}</strong> with a calculated risk profile score of <strong>${score}%</strong>.
      </p>
      
      <div style="background-color: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 18px; margin-bottom: 32px; width: 100%; text-align: left; box-sizing: border-box;">
        <h3 style="color: #f8fafc; font-size: 13px; margin: 0 0 10px 0; font-weight: 700; uppercase tracking-wider;">Risk Factors:</h3>
        <ul style="color: #cbd5e1; font-size: 12px; margin: 0; padding-left: 18px; line-height: 1.5;">
          ${listItems || '<li>Matches blacklisted domain pattern rules.</li>'}
        </ul>
      </div>

      <button id="bypass-btn" style="background: none; border: 1px solid #334155; color: #64748b; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 11px; font-weight: 600; hover:text-white transition-colors">
        Ignore threat and proceed (Dangerous)
      </button>
    </div>
  `;

  document.body.appendChild(overlay);

  const bypassBtn = overlay.querySelector('#bypass-btn');
  if (bypassBtn) {
    bypassBtn.addEventListener('click', () => {
      overlay.remove();
    });
  }
}
