// LEAPFALL state: cast up the tiers, fight the current, land-or-live-bait chain, market days.
import { SPECIES, PREDATORS, BAITS, TACKLE, SPOTS, MARKET_DAYS, CONTRACT_GOAL, CHAIN_MULTS } from './data.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export class GameState {
  constructor(seed = 20261214) {
    this.rng = makeRng(seed);
    this.scene = 'title'; // title | play | journal | market | end
    this.day = 1;
    this.coins = 120;
    this.totalEarned = 0;
    this.rivalCoins = 0;
    this.castsLeft = 8;
    this.spot = 2;
    this.bait = 3;
    this.owned = new Set();
    this.log = []; // {name, kg, coins, mult, day}
    this.caughtCount = 0;
    this.caughtKg = 0;
    this.bestKg = 0;
    this.journal = new Set();
    this.phase = 'idle'; // idle | casting | waiting | fight | decision | predator | resolved
    this.castPower = 0;
    this.hookBand = 2;
    this.fish = null; // {species, kg, value, x, y, fight}
    this.chain = 0; // index into CHAIN_MULTS
    this.chainValue = 0;
    this.tension = 0; // 0..100
    this.lineHp = 100;
    this.reelProgress = 0; // 0..100
    this.predator = null; // {def, kg, timer, x}
    this.message = 'Pick a tier and fly, hold SPACE to charge the cast.';
    this.banner = '';
    this.bannerT = 0;
    this.tideDir = 1;
    this.time = 0;
    this.snapRisk = 0;
    this.stats = { casts: 0, landed: 0, chains: 0, snaps: 0, apexSeen: 0 };
  }
  get market() { return MARKET_DAYS[this.day - 1]; }
  tackleBonus(effect) {
    let total = 0;
    for (const i of this.owned) if (TACKLE[i].effect === effect) total += TACKLE[i].amount;
    return total;
  }
  lineMax() { return 100 + this.tackleBonus('line'); }
  priceMult(band) { return this.market.mult[band] * (1 + this.tackleBonus('price')); }
  fishValue(species, kg) { return Math.round(species.price * (0.22 + kg * 0.06) * this.priceMult(species.band)); }
  startRun() {
    const keep = this.rng;
    Object.assign(this, new GameState(20261214));
    this.rng = keep;
    this.scene = 'play';
    this.tideDir = this.market.tide;
    this.message = 'Day 1: beat the rival angler to ' + CONTRACT_GOAL + 'c in 7 days.';
  }
  pickBand() {
    const spot = SPOTS[this.spot];
    const bait = BAITS[this.bait];
    const weights = spot.bias.map((w, b) => w + (b === bait.band ? bait.pull * 2.2 : 0) + (b <= this.tackleBonus('deep') + 1 ? 0.4 : 0));
    let total = weights.reduce((a, b) => a + b, 0);
    let roll = this.rng() * total;
    for (let b = 0; b < 5; b++) { roll -= weights[b]; if (roll <= 0) return b; }
    return 2;
  }
  cast(power) {
    if (this.phase !== 'idle' || this.castsLeft <= 0) return false;
    const bait = BAITS[this.bait];
    if (this.coins < bait.price) { this.message = 'Not enough coins for ' + bait.name + '.'; return false; }
    this.coins -= bait.price;
    this.castsLeft--;
    this.stats.casts++;
    this.castPower = power;
    this.hookBand = this.pickBand();
    this.phase = 'casting';
    this.phaseT = 0;
    this.message = 'Cast away to the ' + ['lower run', 'fern pool', 'salmon steps', 'mist falls', 'crown pool'][this.hookBand] + '...';
    return true;
  }
  hookFish() {
    const pool = SPECIES.filter((s) => s.band === this.hookBand);
    const species = pool[Math.floor(this.rng() * pool.length)];
    const kg = +(species.kg[0] + this.rng() * (species.kg[1] - species.kg[0])).toFixed(1);
    this.fish = { species, kg, value: this.fishValue(species, kg), fight: 0.6 + species.band * 0.22 + kg * 0.03 };
    this.chain = 0;
    this.chainValue = this.fish.value;
    this.tension = 30;
    this.lineHp = this.lineMax();
    this.reelProgress = 0;
    this.phase = 'fight';
    this.message = species.name + ' ' + kg + 'kg on the line! Hold SPACE to reel, release in the red.';
    return this.fish;
  }
  // dt seconds, reeling boolean. Returns event string or null.
  updateFight(dt, reeling) {
    if (this.phase !== 'fight' || !this.fish) return null;
    const surge = Math.sin(this.time * 2.1 + this.fish.kg) > 0.72 ? 1.8 : 1;
    if (this.rng() < dt * 0.22) this.tension += 13 + this.chain * 3; // sudden run
    if (reeling) {
      this.tension += dt * 25 * this.fish.fight * surge;
      this.reelProgress += dt * 27 * (1 + this.tackleBonus('reel')) * (this.tension > 85 ? 0.45 : 1);
    } else {
      this.tension -= dt * 46;
      this.reelProgress -= dt * 1.4;
    }
    this.tension = Math.max(0, Math.min(112, this.tension));
    this.reelProgress = Math.max(0, Math.min(100, this.reelProgress));
    if (this.tension > 88) this.lineHp -= dt * (this.tension - 88) * 1.15;
    this.snapRisk = Math.max(0, Math.min(96, Math.round((this.tension - 55) * 1.5 + (this.lineMax() - this.lineHp) * 0.5 - this.tackleBonus('snap') * 40)));
    if (this.lineHp <= 0 || this.tension >= 112) return this.snapLine();
    if (this.reelProgress >= 100) {
      this.phase = 'decision';
      this.message = 'At the bank! LAND it safe, or LIVE-BAIT it for x' + CHAIN_MULTS[Math.min(3, this.chain + 1)] + '?';
      return 'decision';
    }
    return null;
  }
  landFish() {
    if (!this.fish) return 0;
    const gained = this.chainValue;
    this.coins += gained;
    this.totalEarned += gained;
    this.caughtCount++;
    this.caughtKg = +(this.caughtKg + this.fish.kg).toFixed(1);
    this.bestKg = Math.max(this.bestKg, this.fish.kg);
    this.journal.add(this.fish.species.name);
    this.log.unshift({ name: this.fish.species.name, kg: this.fish.kg, coins: gained, mult: CHAIN_MULTS[this.chain], day: this.day });
    this.log = this.log.slice(0, 9);
    this.stats.landed++;
    this.banner = '+' + gained + 'c  ' + this.fish.species.name.toUpperCase();
    this.bannerT = 2.2;
    this.message = 'Landed for ' + gained + 'c. ' + (this.castsLeft > 0 ? this.castsLeft + ' casts left today.' : 'Day done — open the market (M).');
    this.fish = null; this.predator = null; this.chain = 0; this.chainValue = 0;
    this.phase = 'idle';
    return gained;
  }
  liveBait() {
    if (!this.fish || this.chain >= 3) return false;
    this.chain++;
    this.stats.chains++;
    const tier = Math.min(PREDATORS.length - 1, this.chain + this.fish.species.band - 1);
    const def = PREDATORS[Math.max(0, tier)];
    const kg = +(def.kg[0] + this.rng() * (def.kg[1] - def.kg[0])).toFixed(1);
    this.predator = { def, kg, timer: 9.5 - this.chain * 1.5, x: 1.25 };
    if (def.tier >= 6) this.stats.apexSeen++;
    this.phase = 'predator';
    this.message = 'LIVE BAIT x' + CHAIN_MULTS[this.chain] + '! A ' + def.name + ' is coming for it...';
    this.banner = 'LIVE BAIT x' + CHAIN_MULTS[this.chain];
    this.bannerT = 2.0;
    return true;
  }
  // Predator closes in; player holds SPACE to keep the bait dancing, releases to rest line.
  updatePredator(dt, holding) {
    if (this.phase !== 'predator' || !this.predator) return null;
    if (holding) this.predator.timer -= dt; // bait must dance to draw the strike
    this.predator.x = Math.max(0.62, this.predator.x - dt * 0.045);
    this.tension = Math.max(18, Math.min(108, this.tension + (holding ? dt * 30 : -dt * 24) + Math.sin(this.time * 3.1) * dt * 22));
    if (this.rng() < dt * 0.30) this.tension += 15 + this.chain * 4; // predator lunges at the bait
    if (this.tension > 92) this.lineHp -= dt * (this.tension - 92) * 1.3;
    this.snapRisk = Math.max(0, Math.min(97, Math.round((this.tension - 50) * 1.45 + (this.lineMax() - this.lineHp) * 0.55 - this.tackleBonus('snap') * 40)));
    if (this.lineHp <= 0 || this.tension >= 108) return this.snapLine();
    if (this.predator.timer <= 0) {
      // Predator strikes: the chain fish becomes the predator itself, worth far more.
      const def = this.predator.def;
      const value = Math.round((this.chainValue * 1.25 + def.price * 0.12) * this.priceMult(4) / Math.max(1, this.market.mult[4]));
      this.fish = { species: { name: def.name, band: 4, price: def.price, body: def.body, belly: def.belly, fin: def.fin, shape: def.shape, stripe: 1 }, kg: this.predator.kg, value, fight: 1.5 + this.chain * 0.3 };
      this.chainValue = value;
      this.predator = null;
      this.reelProgress = 55;
      this.phase = 'fight';
      this.message = def.name + ' took the bait! ' + this.fish.kg + 'kg, worth ' + value + 'c. Reel it in!';
      this.banner = def.name.toUpperCase() + ' ON!';
      this.bannerT = 2.2;
      return 'strike';
    }
    return null;
  }
  snapLine() {
    this.stats.snaps++;
    this.banner = 'LINE SNAPPED!';
    this.bannerT = 2.2;
    this.message = 'The chain is gone. ' + (this.castsLeft > 0 ? this.castsLeft + ' casts left.' : 'Day done — market (M).');
    this.fish = null; this.predator = null; this.chain = 0; this.chainValue = 0;
    this.phase = 'idle';
    return 'snap';
  }
  buyTackle(i) {
    const item = TACKLE[i];
    if (!item || this.owned.has(i) || this.coins < item.price) return false;
    this.coins -= item.price;
    this.owned.add(i);
    if (item.effect === 'casts') this.castsLeft += item.amount;
    return true;
  }
  endDay() {
    // Rival boat earns a seeded amount each day; contract race pressure.
    const rivalGain = Math.round(240 + this.rng() * 260 + this.day * 35);
    this.rivalCoins += rivalGain;
    if (this.day >= 7) { this.scene = 'end'; return 'end'; }
    this.day++;
    this.tideDir = this.market.tide;
    this.castsLeft = 8 + this.tackleBonus('casts');
    this.phase = 'idle';
    this.fish = null; this.predator = null;
    this.scene = 'play';
    this.message = this.market.label + '. Rival banked ' + rivalGain + 'c yesterday.';
    return 'next';
  }
  grade() {
    const ratio = this.totalEarned / CONTRACT_GOAL;
    if (this.totalEarned >= CONTRACT_GOAL && this.totalEarned > this.rivalCoins) return 'S';
    if (ratio >= 0.85) return 'A';
    if (ratio >= 0.6) return 'B';
    if (ratio >= 0.4) return 'C';
    return 'D';
  }
  // Headless bot: plays whole days with a simple policy, proves no softlock.
  static simulate(seed, policy) {
    const g = new GameState(seed);
    g.startRun();
    let steps = 0;
    while (g.scene !== 'end' && steps < 60000) {
      steps++;
      g.time += 0.1;
      if (g.phase === 'idle') {
        if (g.castsLeft <= 0) { g.endDay(); continue; }
        g.spot = Math.floor(g.rng() * 4);
        g.bait = Math.floor(g.rng() * 4);
        if (!g.cast(0.7)) { g.bait = 0; if (!g.cast(0.7)) break; }
        g.hookFish();
      } else if (g.phase === 'fight') {
        g.updateFight(0.1, g.tension < 72);
      } else if (g.phase === 'decision') {
        if (policy === 'greedy' && g.chain < 3 && g.rng() < 0.75) g.liveBait(); else g.landFish();
      } else if (g.phase === 'predator') {
        g.updatePredator(0.1, g.tension < 70);
      } else { g.phase = 'idle'; }
      if (g.coins > 400 && g.owned.size < 4) g.buyTackle(Math.floor(g.rng() * TACKLE.length));
    }
    return { earned: g.totalEarned, rival: g.rivalCoins, landed: g.stats.landed, snaps: g.stats.snaps, chains: g.stats.chains, steps, grade: g.grade(), finished: g.scene === 'end' };
  }
}
