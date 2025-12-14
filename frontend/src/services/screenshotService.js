let screenshotPath = null;

export function setScreenshot(path) {
  screenshotPath = path;
}

export function getScreenshot() {
  return screenshotPath;
}

export function clearScreenshot() {
  screenshotPath = null;
}