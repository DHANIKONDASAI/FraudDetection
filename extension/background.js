"use strict";
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url && tab.url.startsWith('http')) {
        checkUrlThreat(tab.url, tabId);
    }
});
async function checkUrlThreat(url, tabId) {
    try {
        const storage = await new Promise((resolve) => {
            chrome.storage.local.get(['backendUrl'], (res) => resolve(res));
        });
        const baseUrl = storage?.backendUrl || 'http://localhost:8080';
        const checkEndpoint = `${baseUrl}/api/public/extension/scan?url=${encodeURIComponent(url)}`;
        const response = await fetch(checkEndpoint);
        if (!response.ok)
            return;
        const result = await response.json();
        // Guard against navigation before async fetch completes
        const currentTab = await chrome.tabs.get(tabId).catch(() => null);
        if (!currentTab || currentTab.url !== url)
            return;
        const score = result.riskScore || 0;
        let badgeText = 'SAFE';
        let color = '#10b981';
        if (score >= 70) {
            badgeText = 'BLOC';
            color = '#ef4444';
            // Instantly request content script to display the blocker
            chrome.tabs.sendMessage(tabId, { action: 'block', data: result }).catch((err) => {
                console.warn('Failed to send block message to tab:', err);
            });
        }
        else if (score >= 30) {
            badgeText = 'SUSP';
            color = '#f59e0b';
        }
        chrome.action.setBadgeText({ text: badgeText, tabId });
        chrome.action.setBadgeBackgroundColor({ color, tabId });
        // Store in storage
        chrome.storage.local.set({ [url]: result });
    }
    catch (e) {
        console.error('Phishing Shield Service Worker error:', e);
    }
}
