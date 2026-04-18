class Container {
  constructor(capacity, amount = 0) {
    this.capacity = capacity;
    this.amount = amount;
  }

  get isFull() { return this.amount === this.capacity; }
  get isEmpty() { return this.amount === 0; }
  get fillRatio() { return this.amount / this.capacity; }
}

const PRESETS = [
  {
    name: '10・7・3L → 5・5・0L',
    capacities: [10, 7, 3],
    initial: [10, 0, 0],
    goal: [5, 5, 0],
  },
  {
    name: '8・5・3L → 4・4・0L',
    capacities: [8, 5, 3],
    initial: [8, 0, 0],
    goal: [4, 4, 0],
  },
  {
    name: '12・7・5L → 6・6・0L',
    capacities: [12, 7, 5],
    initial: [12, 0, 0],
    goal: [6, 6, 0],
  },
];

class Game {
  constructor(presetIndex = 0) {
    this.presets = PRESETS;
    this.load(presetIndex);
  }

  load(presetIndex) {
    this.presetIndex = presetIndex;
    const preset = this.presets[presetIndex];
    this.containers = preset.capacities.map(
      (cap, i) => new Container(cap, preset.initial[i])
    );
    this.goal = [...preset.goal];
    this.moves = 0;
    this.history = [];
  }

  move(fromIndex, toIndex) {
    if (fromIndex === toIndex) return false;
    const from = this.containers[fromIndex];
    const to = this.containers[toIndex];
    const amount = Math.min(from.amount, to.capacity - to.amount);
    if (amount === 0) return false;

    this.history.push(this.containers.map(c => c.amount));
    from.amount -= amount;
    to.amount += amount;
    this.moves++;
    return true;
  }

  undo() {
    if (this.history.length === 0) return false;
    const prev = this.history.pop();
    this.containers.forEach((c, i) => { c.amount = prev[i]; });
    this.moves = Math.max(0, this.moves - 1);
    return true;
  }

  checkWin() {
    return this.containers.every((c, i) => c.amount === this.goal[i]);
  }

  reset() {
    this.load(this.presetIndex);
  }
}
