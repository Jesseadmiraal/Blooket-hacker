let intervalId = null;
let dashboardAutomationEnabled = false;

async function loadDashboardSetting() {
  const settings = await browser.storage.local.get({ dashboardAutomationEnabled: false });
  dashboardAutomationEnabled = Boolean(settings.dashboardAutomationEnabled);
}

function isDashboardAutomationAllowed() {
  return window.location.hostname !== 'dashboard.blooket.com' || dashboardAutomationEnabled;
}

loadDashboardSetting();

browser.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.dashboardAutomationEnabled) {
    dashboardAutomationEnabled = Boolean(changes.dashboardAutomationEnabled.newValue);
    if (!dashboardAutomationEnabled && window.location.hostname === 'dashboard.blooket.com' && intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }
});

function toggleAutoClick() {
  if (!isDashboardAutomationAllowed()) {
    return false;
  }

  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  } else {
    intervalId = setInterval(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', code: 'Digit1', keyCode: 49, bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keyup', { key: '1', code: 'Digit1', keyCode: 49, bubbles: true }));
    }, 200);
  }
  return intervalId !== null;
}

// Luister naar verzoeken vanuit de popup
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'toggle') {
    let isActive = intervalId !== null;
    if (message.state === false && isActive) {
      clearInterval(intervalId);
      intervalId = null;
      isActive = false;
    } else if (message.state === true && !isActive) {
      isActive = toggleAutoClick();
    }
    sendResponse({ active: isActive });
  } else if (message.action === 'getStatus') {
    sendResponse({ active: intervalId !== null });
  }
});

// Sneltoetsen op het toetsenbord (1 = start, Escape = stop)
window.addEventListener('keydown', (e) => {
  if (e.key === '1' && !intervalId) {
    toggleAutoClick();
  } else if (e.key === 'Escape' && intervalId) {
    toggleAutoClick();
  }
});