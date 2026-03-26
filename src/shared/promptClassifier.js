function classifyPrompt(text) {
  const normalized = text.toLowerCase();

  if (/[=+\-/*^]/.test(normalized) || /\b(solve|equation|integral|matrix|derive)\b/.test(normalized)) {
    return 'math';
  }

  if (/\b(function|const |let |var |class |error|stack trace|python|javascript|typescript|html|css|sql)\b/.test(normalized)) {
    return 'coding';
  }

  return 'text';
}

module.exports = {
  classifyPrompt
};
