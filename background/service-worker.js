importScripts('../shared/word.js');

const panelPorts = new Set();

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }, () => {
  const error = chrome.runtime.lastError;
  if (error) {
    console.error('사이드 패널 동작을 설정하지 못했습니다.', error.message);
  }
});

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'side-panel') {
    return;
  }

  panelPorts.add(port);
  port.onDisconnect.addListener(() => {
    panelPorts.delete(port);
  });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== 'WORD_SELECTION') {
    return;
  }

  const payload = message.payload;
  const isHttpPage = typeof sender.url === 'string' && /^https?:\/\//i.test(sender.url);

  if (
    !sender.tab
    || !isHttpPage
    || !payload
    || !WordUtils.isNormalizedWord(payload.word)
    || typeof payload.example !== 'string'
  ) {
    sendResponse({ accepted: false });
    return;
  }

  let delivered = false;
  for (const port of panelPorts) {
    port.postMessage({ type: 'WORD_SELECTION', payload });
    delivered = true;
  }

  sendResponse({ accepted: delivered });
});
