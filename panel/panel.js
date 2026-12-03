const selectedWordElement = document.getElementById('selected-word');
const selectedExampleElement = document.getElementById('selected-example');

function displaySelection(message) {
  if (!message || message.type !== 'WORD_SELECTION') {
    return;
  }

  const payload = message.payload;
  if (
    !payload
    || !WordUtils.isNormalizedWord(payload.word)
    || typeof payload.example !== 'string'
  ) {
    return;
  }

  selectedWordElement.textContent = payload.word;
  selectedExampleElement.textContent = payload.example || '예문을 찾지 못했습니다.';
}

function connectToServiceWorker() {
  const port = chrome.runtime.connect({ name: 'side-panel' });
  port.onMessage.addListener(displaySelection);
  port.onDisconnect.addListener(() => {
    const error = chrome.runtime.lastError;
    if (error) {
      console.error('백그라운드 연결이 끊겼습니다.', error.message);
    }

    window.setTimeout(connectToServiceWorker, 1000);
  });
}

connectToServiceWorker();
