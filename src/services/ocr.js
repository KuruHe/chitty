const { createWorker } = require('tesseract.js');

async function runOcr(imageBuffer) {
  const worker = await createWorker('eng');

  try {
    const result = await worker.recognize(imageBuffer);
    const text = result.data.text.trim();

    if (!text) {
      throw new Error('OCR completed, but no readable text was found in the screenshot.');
    }

    return text;
  } finally {
    await worker.terminate();
  }
}

module.exports = {
  runOcr
};
