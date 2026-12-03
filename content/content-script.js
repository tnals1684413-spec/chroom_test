function getSentenceExample(range) {
  const commonAncestor = range.commonAncestorContainer;
  const startElement = commonAncestor.nodeType === Node.ELEMENT_NODE
    ? commonAncestor
    : commonAncestor.parentElement;

  if (!startElement) {
    return '';
  }

  const contextElement = startElement.closest(
    'p, li, blockquote, h1, h2, h3, h4, h5, h6, td, th, div'
  ) || startElement;
  const contextText = contextElement.textContent || '';
  if (!contextText) {
    return '';
  }

  const prefixRange = document.createRange();
  prefixRange.selectNodeContents(contextElement);
  prefixRange.setEnd(range.startContainer, range.startOffset);

  const selectionStart = prefixRange.toString().length;
  const selectionEnd = selectionStart + range.toString().length;
  let sentenceStart = 0;
  let sentenceEnd = contextText.length;
  const boundaryPattern = /[.!?…](?:["'’”)\]]*)\s+/g;
  let boundary;

  while ((boundary = boundaryPattern.exec(contextText)) !== null) {
    const boundaryEnd = boundaryPattern.lastIndex;

    if (boundaryEnd <= selectionStart) {
      sentenceStart = boundaryEnd;
    } else if (boundary.index < selectionEnd) {
      sentenceEnd = boundary.index + boundary[0].trimEnd().length;
      break;
    } else if (boundary.index >= selectionEnd) {
      sentenceEnd = boundary.index + boundary[0].trimEnd().length;
      break;
    }
  }

  return contextText.slice(sentenceStart, sentenceEnd).trim();
}

function handleMouseUp() {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
    return;
  }

  const word = WordUtils.normalizeWord(selection.toString());
  if (!word) {
    return;
  }

  const range = selection.getRangeAt(0);
  const example = getSentenceExample(range);
  console.info('[word-selection] detected', {
    wordLength: word.length,
    hasExample: example.length > 0,
    exampleLength: example.length
  });

  chrome.runtime.sendMessage({
    type: 'WORD_SELECTION',
    payload: {
      word,
      example
    }
  }, (response) => {
    const error = chrome.runtime.lastError;
    if (error) {
      console.error('선택한 단어를 패널로 전달하지 못했습니다.', error.message);
      return;
    }

    console.info('[word-selection] delivery', {
      accepted: Boolean(response && response.accepted)
    });
  });
}

document.addEventListener('mouseup', handleMouseUp);
