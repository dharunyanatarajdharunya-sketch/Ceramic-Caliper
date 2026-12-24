const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const slider = document.getElementById('jawSlider');
const guessInput = document.getElementById('guessInput');
const checkBtn = document.getElementById('checkBtn');
const nextBtn = document.getElementById('nextBtn');
const feedback = document.getElementById('feedback');
const scoreEl = document.getElementById('score');
const roundEl = document.getElementById('round');

let score = 0;
let round = 1;
let level = 1;
let jawPosMm = 65;
let targetSizeMm = 42.5;
let isDragging = false;
let roundSolved = false;

let currentShape = SHAPES[0];
const startX = CALIPER_CONFIG.startX;
const scalePxPerMm = CALIPER_CONFIG.scalePxPerMm;

function newRound() {
  roundSolved = false;
  targetSizeMm = Math.floor(Math.random() * 75 + 15) + (Math.random() < 0.5 ? 0 : 0.5);
  currentShape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  jawPosMm = Math.min(100, targetSizeMm + 25);
  slider.value = jawPosMm;
  guessInput.value = '';
  feedback.textContent = `Object: ${currentShape.name} - Move the jaw to measure it!`;
  feedback.style.color = '#94a3b8';
  checkBtn.style.display = 'inline-block';
  nextBtn.style.display = 'none';
  roundEl.textContent = round;
  draw();
}

function drawCeramicObject(x, y, widthPx) {
  ctx.save();
  ctx.fillStyle = currentShape.color;
  ctx.strokeStyle = currentShape.accent;
  ctx.lineWidth = 3;

  const height = 95;
  if (currentShape.type === 'bearing') {
    const radius = widthPx / 2;
    ctx.beginPath();
    ctx.arc(x + radius, y + height / 2, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x + radius, y + height / 2, radius * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.stroke();
  } else if (currentShape.type === 'vase') {
    ctx.beginPath();
    ctx.moveTo(x + widthPx * 0.2, y);
    ctx.lineTo(x + widthPx * 0.8, y);
    ctx.quadraticCurveTo(x + widthPx * 1.15, y + height * 0.5, x + widthPx * 0.75, y + height);
    ctx.lineTo(x + widthPx * 0.25, y + height);
    ctx.quadraticCurveTo(x - widthPx * 0.15, y + height * 0.5, x + widthPx * 0.2, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(x, y, widthPx, height, 10);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const beamY = 110;
  const beamHeight = 46;
  const jawX = startX + jawPosMm * scalePxPerMm;
  const objWidthPx = targetSizeMm * scalePxPerMm;

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`Object: ${currentShape.name}`, 24, 34);

  ctx.fillStyle = '#64748b';
  ctx.fillRect(startX - 24, beamY, 530, beamHeight);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(startX - 24, beamY, 530, beamHeight);

  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(startX - 24, beamY);
  ctx.lineTo(startX, beamY);
  ctx.lineTo(startX, beamY + 180);
  ctx.lineTo(startX - 18, beamY + 150);
  ctx.lineTo(startX - 24, beamY + 150);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = '11px monospace';
  for (let mm = 0; mm <= 100; mm++) {
    const tx = startX + mm * scalePxPerMm;
    const tickH = mm % 10 === 0 ? 18 : (mm % 5 === 0 ? 12 : 7);
    ctx.beginPath();
    ctx.moveTo(tx, beamY + beamHeight);
    ctx.lineTo(tx, beamY + beamHeight - tickH);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = mm % 10 === 0 ? 1.8 : 1;
    ctx.stroke();

    if (mm % 10 === 0) {
      ctx.fillText(mm, tx - 7, beamY + 20);
    }
  }

  drawCeramicObject(startX, beamY + beamHeight + 25, objWidthPx);

  ctx.fillStyle = 'rgba(56, 189, 248, 0.88)';
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 2;

  ctx.fillRect(jawX, beamY - 8, 95, beamHeight + 16);
  ctx.strokeRect(jawX, beamY - 8, 95, beamHeight + 16);

  ctx.beginPath();
  ctx.moveTo(jawX, beamY + beamHeight);
  ctx.lineTo(jawX + 24, beamY + beamHeight);
  ctx.lineTo(jawX + 24, beamY + 150);
  ctx.lineTo(jawX + 18, beamY + 150);
  ctx.lineTo(jawX, beamY + 180);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(jawX + 12, beamY + 8, 70, 28);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(`${jawPosMm.toFixed(1)}mm`, jawX + 17, beamY + 27);
}

function updateJaw(newMm) {
  const clamped = Math.max(0, Math.min(100, newMm));
  jawPosMm = Math.round(clamped * 2) / 2;
  slider.value = jawPosMm;
  draw();
}

slider.addEventListener('input', (e) => {
  updateJaw(parseFloat(e.target.value));
});

function getPointerMm(clientX) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const canvasX = (clientX - rect.left) * scaleX;
  return (canvasX - startX) / scalePxPerMm;
}

canvas.addEventListener('mousedown', (e) => {
  isDragging = true;
  updateJaw(getPointerMm(e.clientX));
});

window.addEventListener('mousemove', (e) => {
  if (isDragging) updateJaw(getPointerMm(e.clientX));
});

window.addEventListener('mouseup', () => {
  isDragging = false;
});

canvas.addEventListener('touchstart', (e) => {
  if (e.touches.length > 0) {
    isDragging = true;
    updateJaw(getPointerMm(e.touches[0].clientX));
  }
}, { passive: true });

window.addEventListener('touchmove', (e) => {
  if (isDragging && e.touches.length > 0) {
    updateJaw(getPointerMm(e.touches[0].clientX));
  }
}, { passive: true });

window.addEventListener('touchend', () => {
  isDragging = false;
});

checkBtn.addEventListener('click', () => {
  const guess = parseFloat(guessInput.value);
  if (Number.isNaN(guess)) {
    feedback.textContent = 'Please enter a measurement in mm!';
    feedback.style.color = '#f59e0b';
    return;
  }

  const diff = Math.abs(guess - targetSizeMm);
  if (diff <= CALIPER_CONFIG.toleranceMm) {
    if (!roundSolved) {
      score += diff === 0 ? 10 : 5;
      scoreEl.textContent = score;
      roundSolved = true;
    }
    feedback.textContent = `Correct! Exact size is ${targetSizeMm.toFixed(1)} mm.`;
    feedback.style.color = '#22c55e';
    checkBtn.style.display = 'none';
    nextBtn.style.display = 'inline-block';
  } else {
    feedback.textContent = `Not quite! Try again (Your entry: ${guess.toFixed(1)} mm).`;
    feedback.style.color = '#f87171';
  }
});

nextBtn.addEventListener('click', () => {
  round += 1;

  if (round > CALIPER_CONFIG.roundsPerLevel) {
    if (level < CALIPER_CONFIG.maxLevels) {
      level++;
      round = 1;
    } else {
      feedback.textContent = 'Congratulations! All 4 Levels Completed!';
      nextBtn.style.display = 'none';
      return;
    }
  }

  newRound();
});

newRound();
