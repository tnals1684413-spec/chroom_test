(() => {
  const wordPattern = /^[A-Za-z]+(?:[-'][A-Za-z]+)*$/;
  const normalizedWordPattern = /^[a-z]+(?:[-'][a-z]+)*$/;

  function normalizeWord(text) {
    if (typeof text !== 'string') {
      return null;
    }

    const candidate = text.trim().replace(/^\p{P}+|\p{P}+$/gu, '');
    if (!wordPattern.test(candidate)) {
      return null;
    }

    return candidate.toLowerCase();
  }

  function isNormalizedWord(word) {
    return typeof word === 'string' && normalizedWordPattern.test(word);
  }

  globalThis.WordUtils = Object.freeze({
    normalizeWord,
    isNormalizedWord
  });
})();
