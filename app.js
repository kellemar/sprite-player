const state = {
  image: new Image(),
  columns: 4,
  rows: 3,
  fps: 10,
  scale: 1.5,
  startFrame: 0,
  endFrame: 11,
  currentFrame: 0,
  isPlaying: true,
  loop: true,
  lastTick: 0,
  objectUrl: null,
  isExporting: false,
  hasStartedAnimationLoop: false,
};

const stageCanvas = document.getElementById("stageCanvas");
const stageContext = stageCanvas.getContext("2d");
const playPauseButton = document.getElementById("playPauseButton");
const stepBackButton = document.getElementById("stepBackButton");
const stepForwardButton = document.getElementById("stepForwardButton");
const frameSlider = document.getElementById("frameSlider");
const frameCounter = document.getElementById("frameCounter");
const modeMeta = document.getElementById("modeMeta");
const sheetImage = document.getElementById("sheetImage");
const gridOverlay = document.getElementById("gridOverlay");
const activeFrameBox = document.getElementById("activeFrameBox");
const sheetMeta = document.getElementById("sheetMeta");
const frameMeta = document.getElementById("frameMeta");
const playbackMeta = document.getElementById("playbackMeta");
const columnsInput = document.getElementById("columnsInput");
const rowsInput = document.getElementById("rowsInput");
const fpsInput = document.getElementById("fpsInput");
const scaleInput = document.getElementById("scaleInput");
const startFrameInput = document.getElementById("startFrameInput");
const endFrameInput = document.getElementById("endFrameInput");
const loopInput = document.getElementById("loopInput");
const fileInput = document.getElementById("fileInput");
const dropZone = document.getElementById("dropZone");
const exportGifButton = document.getElementById("exportGifButton");
const exportStatus = document.getElementById("exportStatus");

state.image.crossOrigin = "anonymous";

function getTotalFrames() {
  return Math.max(1, state.columns * state.rows);
}

function getFrameWidth() {
  return Math.floor(state.image.naturalWidth / state.columns) || 1;
}

function getFrameHeight() {
  return Math.floor(state.image.naturalHeight / state.rows) || 1;
}

function clampFrame(value) {
  return Math.min(Math.max(value, state.startFrame), state.endFrame);
}

function syncInputs() {
  const totalFrames = getTotalFrames();

  columnsInput.value = state.columns;
  rowsInput.value = state.rows;
  fpsInput.value = state.fps;
  scaleInput.value = state.scale;
  startFrameInput.max = totalFrames;
  endFrameInput.max = totalFrames;
  startFrameInput.value = state.startFrame + 1;
  endFrameInput.value = state.endFrame + 1;
  loopInput.checked = state.loop;
  frameSlider.min = state.startFrame;
  frameSlider.max = state.endFrame;
  frameSlider.value = state.currentFrame;
  exportGifButton.disabled = state.isExporting;
}

function syncMeta() {
  const totalFrames = getTotalFrames();
  const frameWidth = getFrameWidth();
  const frameHeight = getFrameHeight();

  sheetMeta.textContent = `${state.image.naturalWidth} x ${state.image.naturalHeight} px`;
  frameMeta.textContent = `${frameWidth} x ${frameHeight} px`;
  playbackMeta.textContent = `${totalFrames} frames at ${state.fps} FPS`;
  frameCounter.textContent = `Frame ${state.currentFrame + 1} / ${totalFrames}`;
  modeMeta.textContent = state.loop ? "Looping" : "Play once";

  gridOverlay.style.backgroundSize = `${100 / state.columns}% ${100 / state.rows}%`;

  const activeColumn = state.currentFrame % state.columns;
  const activeRow = Math.floor(state.currentFrame / state.columns);
  activeFrameBox.style.width = `${100 / state.columns}%`;
  activeFrameBox.style.height = `${100 / state.rows}%`;
  activeFrameBox.style.transform = `translate(${activeColumn * 100}%, ${activeRow * 100}%)`;
}

function drawFrameToContext(frameIndex, context, targetCanvas) {
  const frameWidth = getFrameWidth();
  const frameHeight = getFrameHeight();
  const frameColumn = frameIndex % state.columns;
  const frameRow = Math.floor(frameIndex / state.columns);
  const sourceX = frameColumn * frameWidth;
  const sourceY = frameRow * frameHeight;

  if (targetCanvas) {
    targetCanvas.width = frameWidth;
    targetCanvas.height = frameHeight;
  }

  context.clearRect(0, 0, frameWidth, frameHeight);
  context.imageSmoothingEnabled = false;
  context.drawImage(
    state.image,
    sourceX,
    sourceY,
    frameWidth,
    frameHeight,
    0,
    0,
    frameWidth,
    frameHeight
  );
}

function drawFrame() {
  const frameWidth = getFrameWidth();
  const frameHeight = getFrameHeight();

  stageCanvas.width = frameWidth;
  stageCanvas.height = frameHeight;
  stageCanvas.style.width = `${frameWidth * state.scale}px`;
  stageCanvas.style.height = `${frameHeight * state.scale}px`;
  drawFrameToContext(state.currentFrame, stageContext, stageCanvas);
}

function render() {
  syncInputs();
  syncMeta();
  drawFrame();
}

function nextFrame(step = 1) {
  const proposed = state.currentFrame + step;
  if (proposed > state.endFrame) {
    if (!state.loop) {
      state.currentFrame = state.endFrame;
      state.isPlaying = false;
      playPauseButton.textContent = "Play";
      render();
      return;
    }
    state.currentFrame = state.startFrame;
  } else if (proposed < state.startFrame) {
    state.currentFrame = state.endFrame;
  } else {
    state.currentFrame = proposed;
  }
  render();
}

function updateRangeBounds() {
  const totalFrames = getTotalFrames();
  state.startFrame = Math.min(state.startFrame, totalFrames - 1);
  state.endFrame = Math.min(Math.max(state.endFrame, state.startFrame), totalFrames - 1);
  state.currentFrame = clampFrame(state.currentFrame);
}

function applyGridSettings() {
  state.columns = Math.max(1, Number(columnsInput.value) || 1);
  state.rows = Math.max(1, Number(rowsInput.value) || 1);
  updateRangeBounds();
  render();
}

function loadFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    exportStatus.dataset.tone = "error";
    exportStatus.textContent = "That file is not a supported image.";
    return;
  }

  if (state.objectUrl) {
    URL.revokeObjectURL(state.objectUrl);
  }

  const url = URL.createObjectURL(file);
  state.objectUrl = url;
  exportStatus.dataset.tone = "";
  exportStatus.textContent = `Loaded ${file.name}.`;
  state.image.src = url;
}

function setExportStatus(message, tone = "") {
  exportStatus.dataset.tone = tone;
  exportStatus.textContent = message;
}

function getFrameRange() {
  const frames = [];
  for (let frame = state.startFrame; frame <= state.endFrame; frame += 1) {
    frames.push(frame);
  }
  return frames;
}

async function exportGif() {
  if (state.isExporting) {
    return;
  }

  if (typeof GIF === "undefined") {
    setExportStatus("GIF encoder failed to load.", "error");
    return;
  }

  state.isExporting = true;
  syncInputs();
  setExportStatus("Rendering GIF...", "busy");

  const frameWidth = getFrameWidth();
  const frameHeight = getFrameHeight();
  const offscreenCanvas = document.createElement("canvas");
  const offscreenContext = offscreenCanvas.getContext("2d");
  const delay = Math.max(20, Math.round(1000 / state.fps));
  const gif = new GIF({
    workers: 2,
    quality: 10,
    width: frameWidth,
    height: frameHeight,
    repeat: state.loop ? 0 : -1,
    workerScript: "https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js",
  });

  for (const frameIndex of getFrameRange()) {
    drawFrameToContext(frameIndex, offscreenContext, offscreenCanvas);
    gif.addFrame(offscreenCanvas, { copy: true, delay });
  }

  gif.on("progress", (progress) => {
    const percent = Math.round(progress * 100);
    setExportStatus(`Rendering GIF... ${percent}%`, "busy");
  });

  gif.on("finished", (blob) => {
    const link = document.createElement("a");
    const blobUrl = URL.createObjectURL(blob);
    const fileName = `sprite-${state.startFrame + 1}-${state.endFrame + 1}.gif`;

    link.href = blobUrl;
    link.download = fileName;
    link.click();

    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    state.isExporting = false;
    syncInputs();
    setExportStatus(`Exported ${fileName}.`, "done");
  });

  gif.on("abort", () => {
    state.isExporting = false;
    syncInputs();
    setExportStatus("GIF export was aborted.", "error");
  });

  try {
    gif.render();
  } catch (error) {
    state.isExporting = false;
    syncInputs();
    setExportStatus(`GIF export failed: ${error.message}`, "error");
  }
}

playPauseButton.addEventListener("click", () => {
  state.isPlaying = !state.isPlaying;
  playPauseButton.textContent = state.isPlaying ? "Pause" : "Play";
});

stepBackButton.addEventListener("click", () => {
  state.isPlaying = false;
  playPauseButton.textContent = "Play";
  nextFrame(-1);
});

stepForwardButton.addEventListener("click", () => {
  state.isPlaying = false;
  playPauseButton.textContent = "Play";
  nextFrame(1);
});

frameSlider.addEventListener("input", (event) => {
  state.currentFrame = Number(event.target.value);
  render();
});

columnsInput.addEventListener("change", applyGridSettings);
rowsInput.addEventListener("change", applyGridSettings);

fpsInput.addEventListener("change", () => {
  state.fps = Math.min(60, Math.max(1, Number(fpsInput.value) || 1));
  render();
});

scaleInput.addEventListener("input", () => {
  state.scale = Number(scaleInput.value) || 1;
  render();
});

startFrameInput.addEventListener("change", () => {
  state.startFrame = Math.max(0, Number(startFrameInput.value) - 1 || 0);
  if (state.startFrame > state.endFrame) {
    state.endFrame = state.startFrame;
  }
  updateRangeBounds();
  render();
});

endFrameInput.addEventListener("change", () => {
  state.endFrame = Math.max(0, Number(endFrameInput.value) - 1 || 0);
  if (state.endFrame < state.startFrame) {
    state.startFrame = state.endFrame;
  }
  updateRangeBounds();
  render();
});

loopInput.addEventListener("change", () => {
  state.loop = loopInput.checked;
  render();
});

fileInput.addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (file) {
    loadFile(file);
  }
});

["dragenter", "dragover"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add("is-dragging");
  });
});

["dragleave", "dragend", "drop"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    if (eventName !== "drop" || !dropZone.contains(event.relatedTarget)) {
      dropZone.classList.remove("is-dragging");
    }
  });
});

dropZone.addEventListener("drop", (event) => {
  const [file] = event.dataTransfer.files;
  if (file) {
    loadFile(file);
  }
});

exportGifButton.addEventListener("click", () => {
  exportGif();
});

function animate(timestamp) {
  if (state.isPlaying && timestamp - state.lastTick >= 1000 / state.fps) {
    state.lastTick = timestamp;
    nextFrame(1);
  }
  requestAnimationFrame(animate);
}

state.image.onload = () => {
  sheetImage.src = state.image.src;
  render();
  if (!state.hasStartedAnimationLoop) {
    state.hasStartedAnimationLoop = true;
    requestAnimationFrame(animate);
  }
};

state.image.src = "assets/reference-spritesheet.png";
