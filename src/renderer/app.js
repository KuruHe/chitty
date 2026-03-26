const state = {
  latestEntry: null,
  history: []
};

const nodes = {
  captureButton: document.getElementById('captureButton'),
  copyButton: document.getElementById('copyButton'),
  reaskButton: document.getElementById('reaskButton'),
  responseBody: document.getElementById('responseBody'),
  responseType: document.getElementById('responseType'),
  statusText: document.getElementById('statusText'),
  statusDot: document.getElementById('statusDot'),
  historyList: document.getElementById('historyList'),
  shortcutLabel: document.getElementById('shortcutLabel')
};

function setStatus(message, tone = 'idle') {
  nodes.statusText.textContent = message;
  nodes.statusDot.dataset.tone = tone;
}

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function renderMarkdown(text) {
  const escaped = escapeHtml(text);
  const withCodeBlocks = escaped.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  return withCodeBlocks.replace(/\n/g, '<br />');
}

function renderHistory() {
  if (state.history.length === 0) {
    nodes.historyList.innerHTML = '<p class="history-empty">No previous queries yet.</p>';
    return;
  }

  nodes.historyList.innerHTML = state.history
    .map((entry) => {
      const preview = entry.extractedText.replace(/\s+/g, ' ').slice(0, 120);
      const label = new Date(entry.createdAt).toLocaleString();
      return `
        <article class="history-item">
          <div class="history-meta">
            <span class="history-badge">${entry.promptType}</span>
            <span>${label}</span>
          </div>
          <p class="history-preview">${preview}</p>
        </article>
      `;
    })
    .join('');
}

function renderLatest(entry) {
  state.latestEntry = entry;
  nodes.responseType.textContent = `${entry.promptType} answer`;
  nodes.responseBody.innerHTML = renderMarkdown(entry.answer);
  nodes.copyButton.disabled = false;
  nodes.reaskButton.disabled = false;
}

async function startCapture() {
  setStatus('Preparing capture...', 'busy');
  const result = await window.chitty.startCapture();
  if (!result.ok) {
    setStatus(result.message, 'error');
  }
}

window.chitty.onCaptureRequested(() => {
  startCapture();
});

window.chitty.onCaptureStatus((payload) => {
  setStatus(payload.message, payload.type === 'info' ? 'busy' : payload.type);
});

window.chitty.onCaptureComplete(({ entry, history }) => {
  state.history = history;
  renderLatest(entry);
  renderHistory();
  setStatus('Response ready.', 'success');
});

window.chitty.onCaptureError((message) => {
  setStatus(message, 'error');
});

nodes.captureButton.addEventListener('click', startCapture);

nodes.copyButton.addEventListener('click', async () => {
  if (!state.latestEntry) {
    return;
  }

  await window.chitty.copyResponse(state.latestEntry.answer);
  setStatus('Response copied to clipboard.', 'success');
});

nodes.reaskButton.addEventListener('click', async () => {
  setStatus('Re-asking OpenAI...', 'busy');
  await window.chitty.reask();
});

window.addEventListener('DOMContentLoaded', async () => {
  const bootstrap = await window.chitty.bootstrap();
  state.history = bootstrap.history;
  nodes.shortcutLabel.textContent = bootstrap.shortcut;
  renderHistory();
  window.__CHITTY_READY__ = true;
});
