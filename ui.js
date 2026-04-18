const game = new Game(0);
let selectedIndex = null;

const glassesArea = document.getElementById('glasses-area');
const guideEl = document.getElementById('guide');
const moveCountEl = document.getElementById('move-count');
const undoBtn = document.getElementById('undo-btn');
const resetBtn = document.getElementById('reset-btn');
const presetSelect = document.getElementById('preset-select');
const goalDisplay = document.getElementById('goal-display');
const modalOverlay = document.getElementById('modal-overlay');
const modalMessage = document.getElementById('modal-message');
const modalClose = document.getElementById('modal-close');

// --- Build preset selector ---
game.presets.forEach((p, i) => {
  const opt = document.createElement('option');
  opt.value = i;
  opt.textContent = p.name;
  presetSelect.appendChild(opt);
});

// --- Render helpers ---

function glassHeight(container) {
  // Scale height by capacity so bigger containers are taller
  const maxCap = Math.max(...game.containers.map(c => c.capacity));
  return Math.round((container.capacity / maxCap) * 220) + 40;
}

function buildGlasses() {
  glassesArea.innerHTML = '';
  game.containers.forEach((container, index) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'glass-wrapper';
    wrapper.dataset.index = index;

    const topLabel = document.createElement('div');
    topLabel.className = 'glass-label-top';
    topLabel.textContent = `${container.capacity}L`;

    const glass = document.createElement('div');
    glass.className = 'glass';
    glass.style.height = `${glassHeight(container)}px`;

    const capLabel = document.createElement('div');
    capLabel.className = 'glass-cap-label';
    capLabel.textContent = `最大 ${container.capacity}L`;

    const water = document.createElement('div');
    water.className = 'water';

    const amountLabel = document.createElement('div');
    amountLabel.className = 'glass-amount';

    glass.appendChild(capLabel);
    glass.appendChild(water);
    glass.appendChild(amountLabel);
    wrapper.appendChild(topLabel);
    wrapper.appendChild(glass);
    glassesArea.appendChild(wrapper);

    wrapper.addEventListener('click', () => onGlassClick(index));
  });
}

function updateGlasses() {
  const wrappers = glassesArea.querySelectorAll('.glass-wrapper');
  game.containers.forEach((container, index) => {
    const wrapper = wrappers[index];
    const glass = wrapper.querySelector('.glass');
    const water = wrapper.querySelector('.water');
    const amountLabel = wrapper.querySelector('.glass-amount');

    glass.classList.toggle('selected', index === selectedIndex);

    const pct = container.fillRatio * 100;
    water.style.height = `${pct}%`;

    amountLabel.textContent = `${container.amount}L`;
    amountLabel.className = 'glass-amount' + (container.isEmpty ? ' on-empty' : '');
  });
}

function updateGoal() {
  const goalAmounts = game.goal.map((g, i) =>
    `<span>${g}L</span>`
  ).join(' ・ ');
  goalDisplay.innerHTML = `ゴール：${goalAmounts}`;
}

function updateStats() {
  moveCountEl.textContent = game.moves;
  undoBtn.disabled = game.history.length === 0;
}

function setGuide(text, highlight = false) {
  guideEl.textContent = text;
  guideEl.className = 'guide' + (highlight ? ' highlight' : '');
}

// --- Interaction ---

function onGlassClick(index) {
  if (selectedIndex === null) {
    if (game.containers[index].isEmpty) {
      setGuide('その容器は空です。別の容器を選んでください。');
      return;
    }
    selectedIndex = index;
    updateGlasses();
    setGuide(`容器 ${index + 1} を選択中 → 移し先をクリック`, true);
  } else {
    if (index === selectedIndex) {
      selectedIndex = null;
      updateGlasses();
      setGuide('選択を解除しました。移したい容器をクリックしてください。');
      return;
    }

    const moved = game.move(selectedIndex, index);
    selectedIndex = null;

    if (!moved) {
      setGuide('移せませんでした（移し先が満杯、または移す量がゼロ）。');
    } else {
      setGuide('移したい容器をクリックしてください。');
    }

    updateGlasses();
    updateStats();

    if (moved && game.checkWin()) {
      setTimeout(showWinModal, 480);
    }
  }
}

function showWinModal() {
  modalMessage.innerHTML = `<strong>${game.moves} 手</strong> でクリアしました！`;
  modalOverlay.classList.add('visible');
}

// --- Controls ---

presetSelect.addEventListener('change', () => {
  game.load(Number(presetSelect.value));
  selectedIndex = null;
  buildGlasses();
  updateGlasses();
  updateGoal();
  updateStats();
  setGuide('移したい容器をクリックしてください。');
});

resetBtn.addEventListener('click', () => {
  game.reset();
  selectedIndex = null;
  updateGlasses();
  updateGoal();
  updateStats();
  setGuide('移したい容器をクリックしてください。');
});

undoBtn.addEventListener('click', () => {
  game.undo();
  selectedIndex = null;
  updateGlasses();
  updateStats();
  setGuide('一手戻しました。');
});

modalClose.addEventListener('click', () => {
  modalOverlay.classList.remove('visible');
  game.reset();
  selectedIndex = null;
  updateGlasses();
  updateGoal();
  updateStats();
  setGuide('移したい容器をクリックしてください。');
});

// --- Init ---
buildGlasses();
updateGlasses();
updateGoal();
updateStats();
