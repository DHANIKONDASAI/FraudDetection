"use strict";
document.addEventListener('DOMContentLoaded', () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const activeTab = tabs[0];
        if (activeTab && activeTab.url) {
            evaluateUrl(activeTab.url);
        }
    });
    const rescanBtn = document.getElementById('rescan-btn');
    if (rescanBtn) {
        rescanBtn.addEventListener('click', () => {
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                const activeTab = tabs[0];
                if (activeTab && activeTab.url) {
                    evaluateUrl(activeTab.url, true);
                }
            });
        });
    }
});
async function evaluateUrl(url, force = false) {
    const loader = document.getElementById('loader');
    const resultView = document.getElementById('result-view');
    if (!loader || !resultView)
        return;
    loader.style.display = 'block';
    resultView.style.display = 'none';
    if (!force) {
        const cached = await new Promise((resolve) => {
            chrome.storage.local.get([url], (res) => resolve(res[url]));
        });
        if (cached) {
            displayResult(url, cached);
            return;
        }
    }
    try {
        const storage = await new Promise((resolve) => {
            chrome.storage.local.get(['backendUrl'], (res) => resolve(res));
        });
        const baseUrl = storage?.backendUrl || 'http://localhost:8080';
        const response = await fetch(`${baseUrl}/api/public/extension/scan?url=${encodeURIComponent(url)}`);
        if (response.ok) {
            const data = await response.json();
            chrome.storage.local.set({ [url]: data });
            displayResult(url, data);
        }
        else {
            showError('Unable to scan site (API error)');
        }
    }
    catch (err) {
        showError('Extension API offline or unreachable');
    }
}
function displayResult(url, data) {
    const loader = document.getElementById('loader');
    const resultView = document.getElementById('result-view');
    const urlText = document.getElementById('url-text');
    const scoreText = document.getElementById('score-text');
    const badge = document.getElementById('verdict-badge');
    const reasonsList = document.getElementById('reasons-list');
    const expCard = document.getElementById('explanation-card');
    const expText = document.getElementById('explanation-text');
    if (!loader || !resultView || !urlText || !scoreText || !badge || !reasonsList || !expCard || !expText)
        return;
    loader.style.display = 'none';
    resultView.style.display = 'block';
    urlText.innerText = url;
    scoreText.innerText = `${data.riskScore}%`;
    badge.innerText = data.verdict || 'SAFE';
    badge.className = 'badge';
    if (data.verdict === 'BLOCKED') {
        badge.classList.add('badge-danger');
    }
    else if (data.verdict === 'SUSPICIOUS') {
        badge.classList.add('badge-warning');
    }
    else {
        badge.classList.add('badge-safe');
    }
    reasonsList.innerHTML = '';
    const reasons = data.reasons || [];
    if (reasons.length === 0) {
        const li = document.createElement('li');
        li.innerText = 'No threat indicators detected.';
        reasonsList.appendChild(li);
    }
    else {
        reasons.forEach((r) => {
            const li = document.createElement('li');
            li.innerText = r;
            reasonsList.appendChild(li);
        });
    }
    if (data.explanation) {
        expCard.style.display = 'block';
        // Clean up Markdown markers for popup UI readability
        expText.innerText = data.explanation.replace(/[#*`>]/g, '');
    }
    else {
        expCard.style.display = 'none';
    }
}
function showError(msg) {
    const loader = document.getElementById('loader');
    const resultView = document.getElementById('result-view');
    const urlText = document.getElementById('url-text');
    const scoreText = document.getElementById('score-text');
    const badge = document.getElementById('verdict-badge');
    const reasonsList = document.getElementById('reasons-list');
    const expCard = document.getElementById('explanation-card');
    if (!loader || !resultView || !urlText || !scoreText || !badge || !reasonsList || !expCard)
        return;
    loader.style.display = 'none';
    resultView.style.display = 'block';
    urlText.innerText = '';
    scoreText.innerText = '--';
    badge.innerText = 'ERROR';
    badge.className = 'badge badge-danger';
    reasonsList.innerHTML = `<li>${msg}</li>`;
    expCard.style.display = 'none';
}
