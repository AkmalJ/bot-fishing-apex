// BAITLADDER: APEX CHAIN — catalogue data: species, predators, baits, tackle, spots, market.
export const BANDS = [
  { name: 'SUNLIT SHALLOWS', depth: '0-12m', top: '#39c6d8', bottom: '#1fa8c4', label: '#eafcff' },
  { name: 'KELP TERRACE', depth: '12-30m', top: '#1fa8c4', bottom: '#1288b0', label: '#dcf7ff' },
  { name: 'CORAL WALL', depth: '30-55m', top: '#1288b0', bottom: '#0b6b9c', label: '#d2f0ff' },
  { name: 'TWILIGHT DROP', depth: '55-90m', top: '#0b6b9c', bottom: '#084e86', label: '#c4e8ff' },
  { name: 'APEX ABYSS', depth: '90m+', top: '#084e86', bottom: '#052f5e', label: '#b8dcff' },
];

// 24 species, grouped by home depth band. shape: body roundness, fin: fin style, stripe: pattern id.
export const SPECIES = [
  { name: 'Glass Minnow', band: 0, kg: [0.2, 0.6], price: 6, body: '#bfeef7', belly: '#ffffff', fin: '#7fd4e8', shape: 0.32, stripe: 0 },
  { name: 'Sun Perch', band: 0, kg: [0.4, 1.1], price: 11, body: '#ffb84d', belly: '#ffe3ae', fin: '#f08c2e', shape: 0.48, stripe: 1 },
  { name: 'Lagoon Darter', band: 0, kg: [0.3, 0.9], price: 9, body: '#4dd8a6', belly: '#d8fff0', fin: '#1fae7c', shape: 0.30, stripe: 2 },
  { name: 'Coral Goby', band: 0, kg: [0.2, 0.5], price: 8, body: '#ff7d9c', belly: '#ffd9e2', fin: '#e84f78', shape: 0.42, stripe: 3 },
  { name: 'Tide Skimmer', band: 0, kg: [0.5, 1.4], price: 14, body: '#5ec8f2', belly: '#eaf9ff', fin: '#2e8fd8', shape: 0.28, stripe: 1 },
  { name: 'Kelp Runner', band: 1, kg: [0.8, 2.0], price: 18, body: '#57b96a', belly: '#e2f5d8', fin: '#2e8c46', shape: 0.34, stripe: 2 },
  { name: 'Amber Jacklet', band: 1, kg: [1.2, 3.0], price: 26, body: '#e8a13c', belly: '#fff0d2', fin: '#c46a1e', shape: 0.40, stripe: 1 },
  { name: 'Reef Trumpet', band: 1, kg: [0.7, 1.8], price: 21, body: '#c97fe8', belly: '#f6e2ff', fin: '#9c4fc4', shape: 0.26, stripe: 3 },
  { name: 'Silver Mullet', band: 1, kg: [0.9, 2.4], price: 20, body: '#c9d8e2', belly: '#ffffff', fin: '#8fa8ba', shape: 0.36, stripe: 0 },
  { name: 'Brine Eel', band: 1, kg: [1.0, 2.8], price: 29, body: '#3f7d6b', belly: '#cfe8d8', fin: '#26584a', shape: 0.18, stripe: 2 },
  { name: 'Coral Grouper', band: 2, kg: [2.0, 5.0], price: 44, body: '#e86a4d', belly: '#ffd9c4', fin: '#b83f26', shape: 0.52, stripe: 3 },
  { name: 'Azure Tuna', band: 2, kg: [3.0, 7.5], price: 62, body: '#2e6fd8', belly: '#d8ecff', fin: '#1a4396', shape: 0.38, stripe: 1 },
  { name: 'Lantern Snapper', band: 2, kg: [1.8, 4.2], price: 48, body: '#f26d8d', belly: '#ffe0e8', fin: '#c23a5c', shape: 0.46, stripe: 0 },
  { name: 'Stone Bass', band: 2, kg: [2.5, 6.0], price: 52, body: '#7d8a96', belly: '#e8eef2', fin: '#525e68', shape: 0.54, stripe: 2 },
  { name: 'Ember Koi', band: 2, kg: [1.5, 3.6], price: 71, body: '#ff8c42', belly: '#fff3e0', fin: '#e85d1e', shape: 0.44, stripe: 3 },
  { name: 'Twilight Cod', band: 3, kg: [3.5, 8.0], price: 78, body: '#5c7da8', belly: '#dce8f5', fin: '#38557c', shape: 0.48, stripe: 2 },
  { name: 'Violet Ray', band: 3, kg: [4.0, 9.0], price: 94, body: '#8c6fe8', belly: '#ece2ff', fin: '#5f3fc4', shape: 0.62, stripe: 3 },
  { name: 'Ghost Hake', band: 3, kg: [2.8, 6.5], price: 83, body: '#d8e6ee', belly: '#ffffff', fin: '#a8c2d2', shape: 0.34, stripe: 0 },
  { name: 'Iron Mackerel', band: 3, kg: [3.2, 7.0], price: 86, body: '#4d7d96', belly: '#e2f0f5', fin: '#2e5468', shape: 0.36, stripe: 1 },
  { name: 'Abyss Lantern', band: 4, kg: [5.0, 11.0], price: 128, body: '#2e4d7d', belly: '#c4dcff', fin: '#16283f', shape: 0.50, stripe: 3 },
  { name: 'Crown Angler', band: 4, kg: [6.0, 13.0], price: 156, body: '#3c2e5c', belly: '#d8ccff', fin: '#1e1633', shape: 0.56, stripe: 2 },
  { name: 'Pearl Leviathan', band: 4, kg: [8.0, 18.0], price: 210, body: '#e8e2f2', belly: '#ffffff', fin: '#b8a8d8', shape: 0.44, stripe: 0 },
  { name: 'Obsidian Pike', band: 4, kg: [4.5, 10.0], price: 142, body: '#23232e', belly: '#8c96a8', fin: '#0f0f16', shape: 0.30, stripe: 1 },
  { name: 'Golden Abyss Koi', band: 4, kg: [3.0, 6.0], price: 240, body: '#ffcf4d', belly: '#fff6d8', fin: '#e89c1e', shape: 0.46, stripe: 3 },
];

// 6 predator tiers that climb the bait ladder. tier 6 is the APEX.
export const PREDATORS = [
  { name: 'Reef Shark', tier: 1, kg: [6, 12], price: 90, body: '#7d96a8', belly: '#eef5f8', fin: '#52687a', shape: 0.34, teeth: 0.5 },
  { name: 'Barracuda King', tier: 2, kg: [8, 16], price: 130, body: '#5c8a7d', belly: '#e2f2ea', fin: '#38584c', shape: 0.26, teeth: 0.8 },
  { name: 'Tiger Shark', tier: 3, kg: [14, 26], price: 190, body: '#8a7d68', belly: '#f5efe2', fin: '#5c5240', shape: 0.38, teeth: 0.7 },
  { name: 'Giant Trevally', tier: 4, kg: [18, 34], price: 260, body: '#4d6b8a', belly: '#dceaf5', fin: '#2e445c', shape: 0.52, teeth: 0.4 },
  { name: 'Abyss Orca', tier: 5, kg: [30, 55], price: 420, body: '#1c2430', belly: '#ffffff', fin: '#0c1016', shape: 0.46, teeth: 0.6 },
  { name: 'APEX MAW', tier: 6, kg: [60, 120], price: 900, body: '#14283f', belly: '#9cc4e8', fin: '#081424', shape: 0.50, teeth: 1.0 },
];

// 8 baits: band affinity pulls the cast toward that depth, price per cast.
export const BAITS = [
  { name: 'Shrimp Bits', band: 0, price: 0, pull: 0.5 },
  { name: 'Sand Crab', band: 0, price: 4, pull: 0.8 },
  { name: 'Kelp Worm', band: 1, price: 6, pull: 0.8 },
  { name: 'Glow Squid', band: 2, price: 10, pull: 0.9 },
  { name: 'Coral Prawn', band: 2, price: 14, pull: 1.1 },
  { name: 'Moon Jelly', band: 3, price: 18, pull: 1.0 },
  { name: 'Abyss Lure', band: 4, price: 26, pull: 1.1 },
  { name: 'Golden Chum', band: 4, price: 40, pull: 1.5 },
];

// 12 tackle upgrades in the shop. effect keys feed the state formulas.
export const TACKLE = [
  { name: 'Braided Line I', price: 60, effect: 'line', amount: 18, blurb: '+18 line strength' },
  { name: 'Braided Line II', price: 140, effect: 'line', amount: 30, blurb: '+30 line strength' },
  { name: 'Carbon Rod', price: 120, effect: 'reel', amount: 0.18, blurb: '+18% reel speed' },
  { name: 'Titanium Reel', price: 260, effect: 'reel', amount: 0.30, blurb: '+30% reel speed' },
  { name: 'Calm Hands', price: 90, effect: 'snap', amount: 0.18, blurb: '-18% snap risk' },
  { name: 'Steady Grip', price: 200, effect: 'snap', amount: 0.25, blurb: '-25% snap risk' },
  { name: 'Deep Sinker', price: 80, effect: 'deep', amount: 1, blurb: 'casts sink 1 band deeper' },
  { name: 'Apex Sinker', price: 220, effect: 'deep', amount: 1, blurb: 'casts sink 1 band deeper' },
  { name: 'Market Charm', price: 110, effect: 'price', amount: 0.12, blurb: '+12% sale prices' },
  { name: 'Guild Seal', price: 280, effect: 'price', amount: 0.20, blurb: '+20% sale prices' },
  { name: 'Extra Cooler', price: 100, effect: 'casts', amount: 2, blurb: '+2 casts per day' },
  { name: 'Dawn Lantern', price: 180, effect: 'casts', amount: 3, blurb: '+3 casts per day' },
];

// 4 fishing spots: each biases which bands the cast lands in.
export const SPOTS = [
  { name: 'Lagoon Mouth', bias: [3, 2, 1, 0, 0], note: 'shallow, safe' },
  { name: 'Kelp Terrace', bias: [1, 3, 2, 0, 0], note: 'mid-water mix' },
  { name: 'Coral Wall', bias: [0, 1, 3, 2, 0], note: 'rich, risky' },
  { name: 'Apex Trench', bias: [0, 0, 1, 2, 3], note: 'deep giants' },
];

// 7 market days: deterministic price multipliers per band, tide direction per day.
export const MARKET_DAYS = [
  { label: 'DAY 1 · CALM MARKET', mult: [1.0, 1.0, 1.0, 1.0, 1.0], tide: 1 },
  { label: 'DAY 2 · REEF DEMAND', mult: [0.9, 1.1, 1.35, 1.0, 0.9], tide: -1 },
  { label: 'DAY 3 · SHALLOW FESTIVAL', mult: [1.5, 1.2, 0.9, 0.85, 0.8], tide: 1 },
  { label: 'DAY 4 · DEEP BUYERS', mult: [0.8, 0.9, 1.1, 1.4, 1.6], tide: -1 },
  { label: 'DAY 5 · STORM PRICES', mult: [1.2, 1.25, 1.2, 1.15, 1.1], tide: 1 },
  { label: 'DAY 6 · APEX BOUNTY', mult: [0.85, 0.9, 1.0, 1.2, 1.9], tide: -1 },
  { label: 'DAY 7 · FINAL AUCTION', mult: [1.3, 1.3, 1.4, 1.5, 1.7], tide: 1 },
];

export const CONTRACT_GOAL = 2400; // coins across 7 days to beat the rival boat
export const CHAIN_MULTS = [1, 2, 4, 8];
