const screenshotDesktop = require('screenshot-desktop');
const { Jimp } = require('jimp');

async function captureScreen() {
  return screenshotDesktop({ format: 'png' });
}

async function cropScreenshot(buffer, region) {
  const image = await Jimp.read(buffer);
  const x = Math.max(0, Math.round(region.x));
  const y = Math.max(0, Math.round(region.y));
  const width = Math.max(1, Math.min(image.bitmap.width - x, Math.round(region.width)));
  const height = Math.max(1, Math.min(image.bitmap.height - y, Math.round(region.height)));
  const safeRegion = {
    x,
    y,
    width,
    height
  };

  return image
    .clone()
    .crop(safeRegion)
    .getBuffer('image/png');
}

module.exports = {
  captureScreen,
  cropScreenshot
};
