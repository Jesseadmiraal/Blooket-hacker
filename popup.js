document.addEventListener('DOMContentLoaded', async () => {
  const toggleSwitch = document.getElementById('toggleSwitch');
  const settingsButton = document.getElementById('settingsButton');
  const settingsPanel = document.getElementById('settingsPanel');
  const eventBackground = document.getElementById('eventBackground');
  const dashboardAutomation = document.getElementById('dashboardAutomation');
  const infoLink = document.querySelector('.info-link');
  const showInfoIcon = document.getElementById('showInfoIcon');
  const toggleError = document.getElementById('toggleError');
  const toggleErrorText = document.getElementById('toggleErrorText');
  const eventBackgroundEnabled = localStorage.getItem('eventBackgroundEnabled') !== 'false';
  const infoIconEnabled = localStorage.getItem('infoIconEnabled') !== 'false';
  const dashboardSettings = await browser.storage.local.get({ dashboardAutomationEnabled: false });

  function showToggleError(message) {
    toggleErrorText.textContent = message;
    toggleError.hidden = false;
  }

  function clearToggleError() {
    toggleErrorText.textContent = '';
    toggleError.hidden = true;
  }

  eventBackground.checked = eventBackgroundEnabled;
  dashboardAutomation.checked = dashboardSettings.dashboardAutomationEnabled;
  showInfoIcon.checked = infoIconEnabled;
  infoLink.hidden = !infoIconEnabled;
  document.body.classList.toggle('no-event-background', !eventBackgroundEnabled);

  settingsButton.addEventListener('click', () => {
    const isExpanded = settingsButton.getAttribute('aria-expanded') === 'true';
    settingsButton.setAttribute('aria-expanded', String(!isExpanded));
    settingsPanel.hidden = isExpanded;
  });

  document.addEventListener('click', (event) => {
    if (
      !settingsPanel.hidden &&
      !settingsPanel.contains(event.target) &&
      !settingsButton.contains(event.target)
    ) {
      settingsPanel.hidden = true;
      settingsButton.setAttribute('aria-expanded', 'false');
    }
  });

  eventBackground.addEventListener('change', () => {
    localStorage.setItem('eventBackgroundEnabled', String(eventBackground.checked));
    document.body.classList.toggle('no-event-background', !eventBackground.checked);
  });

  showInfoIcon.addEventListener('change', () => {
    localStorage.setItem('infoIconEnabled', String(showInfoIcon.checked));
    infoLink.hidden = !showInfoIcon.checked;
  });

  dashboardAutomation.addEventListener('change', async () => {
    dashboardSettings.dashboardAutomationEnabled = dashboardAutomation.checked;
    await browser.storage.local.set({
      dashboardAutomationEnabled: dashboardAutomation.checked
    });
  });

  // Vraag de huidige status op bij de achtergrond/content script
  let tabs = await browser.tabs.query({ active: true, currentWindow: true });
  if (tabs[0]) {
    try {
      const response = await browser.tabs.sendMessage(tabs[0].id, { action: "getStatus" });
      toggleSwitch.checked = Boolean(response && response.active);
    } catch (error) {
      toggleSwitch.checked = false;
    }
  }

  // Als de schakelaar wordt omgezet
  toggleSwitch.addEventListener('change', async () => {
    clearToggleError();
    let tabs = await browser.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]) {
      let url;
      try {
        url = new URL(tabs[0].url);
      } catch (error) {
        url = null;
      }

      const supportedHost =
        url &&
        (url.hostname === 'solo.blooket.com' ||
          url.hostname === 'classic.blooket.com' ||
          url.hostname === 'dashboard.blooket.com');

      if (toggleSwitch.checked && !supportedHost) {
        toggleSwitch.checked = false;
        showToggleError('Use the game mode study (solo) or turn on speeding up the opening of packs in the settings.');
        return;
      }

      if (
        toggleSwitch.checked &&
        url.hostname === 'dashboard.blooket.com' &&
        !dashboardSettings.dashboardAutomationEnabled
      ) {
        toggleSwitch.checked = false;
        showToggleError('Speeding up opening packs is disabled in Settings.');
        return;
      }

      try {
        const response = await browser.tabs.sendMessage(tabs[0].id, {
          action: "toggle",
          state: toggleSwitch.checked
        });
        toggleSwitch.checked = Boolean(response && response.active);
      } catch (error) {
        toggleSwitch.checked = false;
      }
    }
  });
});