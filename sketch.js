function setup() {
  createCanvas(400, 400);
}
let fireworks = [];
let stats = {
  strikeout: 0,
  single: 0,
  double: 0,
  triple: 0,
  homerun: 0
};

let atBats;
let currentFirework = null;
let launchIndex = 0;
let showOver = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont('Arial');
  textSize(16);
  textAlign(LEFT, TOP);
  frameRate(50);

  // Replace with real data if available
  atBats = generateMockData(200);
  resetStats();

  for (let result of atBats) {
    fireworks.push(new Firework(result));
  }

  currentFirework = fireworks[launchIndex];
  stats[currentFirework.type]++;
}

function draw() {
  background(0, 80);

  // Display stats
  fill(255);
  text(`Strikeouts (Duds): ${stats.strikeout}
Singles (White): ${stats.single}
Doubles (Blue): ${stats.double}
Triples (Red): ${stats.triple}
Home Runs (Multicolor): ${stats.homerun}`, 20, 20);

  if (showOver) {
    textSize(32);
    fill(255, 200, 50);
    textAlign(CENTER, CENTER);
    text("Season Complete!", width / 2, height / 2);
    return;
  }

  if (currentFirework) {
    currentFirework.update();
    currentFirework.show();

    if (currentFirework.done()) {
      launchIndex++;
      if (launchIndex >= fireworks.length) {
        showOver = true;
        currentFirework = null;
        return;
      }
      currentFirework = fireworks[launchIndex];
      stats[currentFirework.type]++;
    }
  }
}

// ✅ Resizes canvas when the window changes size
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// Reset stats to zero
function resetStats() {
  for (let key in stats) stats[key] = 0;
}

class Firework {
  constructor(type) {
    this.type = type;
    this.x = random(width);
    this.y = height;
    this.prevY = this.y;
    this.exploded = false;
    this.particles = [];
    this.timer = random(15, 40);
  }

  update() {
    if (this.timer > 0) {
      this.prevY = this.y;
      this.y -= 10;
      this.timer--;
    } else if (!this.exploded) {
      this.explode();
      this.exploded = true;
    }
    for (let p of this.particles) {
      p.update();
    }
  }

  explode() {
    if (this.type === 'strikeout') return;

    let colors = [];
    if (this.type === 'single') colors = [color(255)];
    if (this.type === 'double') colors = [color(0, 0, 255)];
    if (this.type === 'triple') colors = [color(255, 0, 0)];
    if (this.type === 'homerun')
      colors = [color(255), color(0, 0, 255), color(255, 0, 0)];

    for (let i = 0; i < 50; i++) {
      let c = random(colors);
      this.particles.push(new Particle(this.x, this.y, c));
    }
  }

  show() {
    if (!this.exploded) {
      stroke(200);
      strokeWeight(2);
      line(this.x, this.y, this.x, this.prevY);
      noStroke();
      fill(200);
      ellipse(this.x, this.y, 6, 6);
    }
    for (let p of this.particles) {
      p.show();
    }
  }

  done() {
    if (this.type === 'strikeout' && !this.exploded && this.y < 0) return true;
    if (this.exploded) {
      return this.particles.every(p => p.lifespan <= 0);
    }
    return false;
  }
}

class Particle {
  constructor(x, y, col) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.random2D().mult(random(3, 7));
    this.acc = createVector(0, 0.12);
    this.lifespan = 160;
    this.color = col;
  }

  update() {
    this.vel.add(this.acc);
    this.pos.add(this.vel);
    this.lifespan -= 6;
  }

  show() {
    noStroke();
    fill(
      this.color.levels[0],
      this.color.levels[1],
      this.color.levels[2],
      this.lifespan
    );
    ellipse(this.pos.x, this.pos.y, 4);
  }
}

function generateMockData(n) {
  let outcomes = ['strikeout', 'single', 'double', 'triple', 'homerun'];
  let weights = [0.25, 0.35, 0.2, 0.05, 0.15];
  let data = [];
  for (let i = 0; i < n; i++) {
    let r = random();
    let sum = 0;
    for (let j = 0; j < outcomes.length; j++) {
      sum += weights[j];
      if (r < sum) {
        data.push(outcomes[j]);
        break;
      }
    }
  }
  return data;
}
