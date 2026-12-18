document.addEventListener('DOMContentLoaded', async () => {
  const toggleSwitch = document.getElementById('toggleSwitch');

  // Vraag de huidige status op bij de achtergrond/content script
  let tabs = await browser.tabs.query({ active: true, currentWindow: true });
  if (tabs[0]) {
    browser.tabs.sendMessage(tabs[0].id, { action: "getStatus" }, (response) => {
      if (response && response.isActive) {
        toggleSwitch.checked = true;
      }
    });
  }

  // Als de schakelaar wordt omgezet
  toggleSwitch.addEventListener('change', async () => {
    let tabs = await browser.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]) {
      browser.tabs.sendMessage(tabs[0].id, { 
        action: "toggle", 
        state: toggleSwitch.checked 
      });
    }
  });
});