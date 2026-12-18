let intervalId = null;

function toggleAutoClick() {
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
    const isActive = toggleAutoClick();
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