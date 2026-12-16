chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_DOMAIN_NOTE') {
    (async () => {
      const { domainNotes = {} } = await chrome.storage.local.get({ domainNotes: {} });
      sendResponse({ ok: true, note: domainNotes[message.payload.hostname] || '' });
    })();
    return true;
  }

  if (message.type === 'SAVE_DOMAIN_NOTE') {
    (async () => {
      const { domainNotes = {} } = await chrome.storage.local.get({ domainNotes: {} });
      if (message.payload.text.trim() === '') {
        delete domainNotes[message.payload.hostname];
      } else {
        domainNotes[message.payload.hostname] = {
          text: message.payload.text,
          updatedAt: Date.now()
        };
      }
      await chrome.storage.local.set({ domainNotes });
      sendResponse({ ok: true });
    })();
    return true;
  }

  if (message.type === 'GET_ALL_NOTES') {
    (async () => {
      const { domainNotes = {} } = await chrome.storage.local.get({ domainNotes: {} });
      sendResponse({ ok: true, notes: domainNotes });
    })();
    return true;
  }
});