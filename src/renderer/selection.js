const image = document.getElementById('captureImage');
const selectionBox = document.getElementById('selectionBox');

const state = {
  dragging: false,
  originX: 0,
  originY: 0,
  currentRect: null
};

function clearSelection() {
  selectionBox.style.display = 'none';
  state.currentRect = null;
}

function updateSelection(clientX, clientY) {
  const rect = image.getBoundingClientRect();
  const startX = Math.max(rect.left, Math.min(state.originX, clientX));
  const startY = Math.max(rect.top, Math.min(state.originY, clientY));
  const endX = Math.min(rect.right, Math.max(state.originX, clientX));
  const endY = Math.min(rect.bottom, Math.max(state.originY, clientY));

  const width = Math.max(1, endX - startX);
  const height = Math.max(1, endY - startY);

  state.currentRect = { x: startX, y: startY, width, height };
  selectionBox.style.display = 'block';
  selectionBox.style.left = `${startX}px`;
  selectionBox.style.top = `${startY}px`;
  selectionBox.style.width = `${width}px`;
  selectionBox.style.height = `${height}px`;
}

async function submitSelection(useFullScreen = false) {
  if (useFullScreen) {
    await window.selectionBridge.submit({ useFullScreen: true });
    clearSelection();
    return;
  }

  if (!state.currentRect) {
    return;
  }

  const bounds = image.getBoundingClientRect();
  const scaleX = image.naturalWidth / bounds.width;
  const scaleY = image.naturalHeight / bounds.height;

  const region = {
    x: (state.currentRect.x - bounds.left) * scaleX,
    y: (state.currentRect.y - bounds.top) * scaleY,
    width: state.currentRect.width * scaleX,
    height: state.currentRect.height * scaleY
  };

  await window.selectionBridge.submit({ useFullScreen: false, region });
  clearSelection();
}

image.addEventListener('mousedown', (event) => {
  state.dragging = true;
  state.originX = event.clientX;
  state.originY = event.clientY;
  updateSelection(event.clientX, event.clientY);
});

window.addEventListener('mousemove', (event) => {
  if (!state.dragging) {
    return;
  }

  updateSelection(event.clientX, event.clientY);
});

window.addEventListener('mouseup', () => {
  if (!state.dragging) {
    return;
  }

  state.dragging = false;
});

window.addEventListener('keydown', async (event) => {
  if (event.key === 'Escape') {
    await window.selectionBridge.cancel();
    clearSelection();
  }

  if (event.key === 'Enter') {
    await submitSelection(true);
  }
});

window.addEventListener('dblclick', async () => {
  if (state.currentRect) {
    await submitSelection(false);
  }
});

window.selectionBridge.onOpen(({ image: imageBase64 }) => {
  image.src = `data:image/png;base64,${imageBase64}`;
  clearSelection();
});
