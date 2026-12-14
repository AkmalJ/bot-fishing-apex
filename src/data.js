// LEAPFALL: GORGE CHAIN — catalogue: 24 river species, 5 falls tiers, 6 predators, 8 flies, 12 tackle.
export const BANDS = [
  { name: 'LOWER RUN', depth: 'TIER 1', top: '#2fb7a5', bottom: '#147d78', label: '#eafff8' },
  { name: 'FERN POOL', depth: 'TIER 2', top: '#25a8b8', bottom: '#0f6f8c', label: '#e6fbff' },
  { name: 'SALMON STEPS', depth: 'TIER 3', top: '#1d92c4', bottom: '#0b5d94', label: '#e2f4ff' },
  { name: 'MIST FALLS', depth: 'TIER 4', top: '#2a7fc0', bottom: '#0d4a86', label: '#dcefff' },
  { name: 'CROWN POOL', depth: 'TIER 5', top: '#3a6fc4', bottom: '#123a78', label: '#d8e9ff' },
];

export const SPECIES = [
  { name: 'Glass Dace', band: 0, kg: [0.2, 0.6], price: 6, body: '#bfe8d8', belly: '#ffffff', fin: '#6fc4a8', shape: 0.30, stripe: 0 },
  { name: 'Sun Chub', band: 0, kg: [0.4, 1.1], price: 11, body: '#ffb84d', belly: '#ffe3ae', fin: '#f08c2e', shape: 0.46, stripe: 1 },
  { name: 'Fern Darter', band: 0, kg: [0.3, 0.9], price: 9, body: '#4dd8a6', belly: '#d8fff0', fin: '#1fae7c', shape: 0.28, stripe: 2 },
  { name: 'Pebble Goby', band: 0, kg: [0.2, 0.5], price: 8, body: '#ff9d7d', belly: '#ffe2d2', fin: '#e86a3f', shape: 0.42, stripe: 3 },
  { name: 'Skim Minnow', band: 0, kg: [0.5, 1.4], price: 14, body: '#5ec8f2', belly: '#eaf9ff', fin: '#2e8fd8', shape: 0.27, stripe: 1 },
  { name: 'Rainbow Trout', band: 1, kg: [0.8, 2.2], price: 24, body: '#7fc4a8', belly: '#ffe8ee', fin: '#e86a8c', shape: 0.34, stripe: 3 },
  { name: 'Amber Grayling', band: 1, kg: [0.7, 1.8], price: 26, body: '#c9a8e8', belly: '#f6ecff', fin: '#8c5fc4', shape: 0.36, stripe: 2 },
  { name: 'Copper Charr', band: 1, kg: [1.0, 2.6], price: 29, body: '#d87d4d', belly: '#ffe8d2', fin: '#a84f26', shape: 0.40, stripe: 3 },
  { name: 'Silver Smelt', band: 1, kg: [0.9, 2.4], price: 20, body: '#c9d8e2', belly: '#ffffff', fin: '#8fa8ba', shape: 0.32, stripe: 0 },
  { name: 'Moss Eel', band: 1, kg: [1.0, 2.8], price: 31, body: '#3f7d5c', belly: '#d2ecd8', fin: '#26583f', shape: 0.18, stripe: 2 },
  { name: 'King Salmon', band: 2, kg: [3.0, 7.5], price: 68, body: '#8aa8b8', belly: '#f2f7f5', fin: '#4d6b7d', shape: 0.38, stripe: 3 },
  { name: 'Sockeye Salmon', band: 2, kg: [2.0, 5.0], price: 58, body: '#d84d3f', belly: '#ffd9c9', fin: '#5c7d4d', shape: 0.40, stripe: 0 },
  { name: 'Coho Salmon', band: 2, kg: [2.2, 5.6], price: 60, body: '#6b96b8', belly: '#eef5f8', fin: '#385a78', shape: 0.38, stripe: 3 },
  { name: 'Stone Trout', band: 2, kg: [2.5, 6.0], price: 52, body: '#7d8a7a', belly: '#eef2e2', fin: '#525e4a', shape: 0.50, stripe: 2 },
  { name: 'Ember Koi', band: 2, kg: [1.5, 3.6], price: 74, body: '#ff8c42', belly: '#fff3e0', fin: '#e85d1e', shape: 0.44, stripe: 3 },
  { name: 'Mist Steelhead', band: 3, kg: [3.5, 8.0], price: 86, body: '#5c8da8', belly: '#dcecf5', fin: '#385a78', shape: 0.38, stripe: 3 },
  { name: 'Violet Char', band: 3, kg: [3.0, 7.0], price: 94, body: '#8c6fe8', belly: '#ece2ff', fin: '#5f3fc4', shape: 0.42, stripe: 3 },
  { name: 'Ghost Whitefish', band: 3, kg: [2.8, 6.5], price: 80, body: '#d8e6ee', belly: '#ffffff', fin: '#a8c2d2', shape: 0.34, stripe: 0 },
  { name: 'Iron Dolly', band: 3, kg: [3.2, 7.4], price: 88, body: '#4d7d8c', belly: '#e2f0f5', fin: '#2e5468', shape: 0.40, stripe: 3 },
  { name: 'Crown Salmon', band: 4, kg: [6.0, 13.0], price: 168, body: '#c46a3f', belly: '#ffe9d2', fin: '#7d3f26', shape: 0.42, stripe: 3 },
  { name: 'Pearl Sturgeon', band: 4, kg: [8.0, 18.0], price: 220, body: '#e8e2f2', belly: '#ffffff', fin: '#b8a8d8', shape: 0.34, stripe: 0 },
  { name: 'Obsidian Pike', band: 4, kg: [4.5, 10.0], price: 148, body: '#2a332e', belly: '#9cb0a0', fin: '#141c18', shape: 0.27, stripe: 1 },
  { name: 'Golden Falls Koi', band: 4, kg: [3.0, 6.0], price: 250, body: '#ffcf4d', belly: '#fff6d8', fin: '#e89c1e', shape: 0.46, stripe: 3 },
  { name: 'Ancient Taimen', band: 4, kg: [7.0, 15.0], price: 196, body: '#7d5c48', belly: '#f2e2d2', fin: '#4d3828', shape: 0.36, stripe: 3 },
];

export const PREDATORS = [
  { name: 'Northern Pike', tier: 1, kg: [6, 12], price: 95, body: '#5c7d52', belly: '#eef5e2', fin: '#38543a', shape: 0.26, teeth: 0.8 },
  { name: 'Muskellunge', tier: 2, kg: [9, 17], price: 140, body: '#6b7d68', belly: '#f0f2e2', fin: '#44543f', shape: 0.27, teeth: 0.9 },
  { name: 'Bull Trout King', tier: 3, kg: [13, 24], price: 200, body: '#7d6b52', belly: '#f7ecd8', fin: '#54432e', shape: 0.40, teeth: 0.6 },
  { name: 'Giant Sturgeon', tier: 4, kg: [20, 38], price: 280, body: '#5c6b78', belly: '#e8eef2', fin: '#38444e', shape: 0.32, teeth: 0.3 },
  { name: 'Falls Leviathan', tier: 5, kg: [34, 60], price: 450, body: '#27455c', belly: '#cfe6f2', fin: '#142a3c', shape: 0.42, teeth: 0.7 },
  { name: 'CROWN MAW', tier: 6, kg: [65, 125], price: 950, body: '#1a2e3c', belly: '#a8d2e8', fin: '#0c1a26', shape: 0.46, teeth: 1.0 },
];

export const BAITS = [
  { name: 'Mayfly', band: 0, price: 0, pull: 0.5 },
  { name: 'Caddis Fly', band: 0, price: 4, pull: 0.8 },
  { name: 'Stonefly', band: 1, price: 6, pull: 0.8 },
  { name: 'Salmon Egg', band: 2, price: 10, pull: 0.9 },
  { name: 'Shrimp Fly', band: 2, price: 14, pull: 1.1 },
  { name: 'Mist Midge', band: 3, price: 18, pull: 1.0 },
  { name: 'Crown Lure', band: 4, price: 26, pull: 1.1 },
  { name: 'Golden Roe', band: 4, price: 40, pull: 1.5 },
];

export const TACKLE = [
  { name: 'Braided Line I', price: 60, effect: 'line', amount: 18, blurb: '+18 line strength' },
  { name: 'Braided Line II', price: 140, effect: 'line', amount: 30, blurb: '+30 line strength' },
  { name: 'Carbon Rod', price: 120, effect: 'reel', amount: 0.18, blurb: '+18% reel speed' },
  { name: 'Titanium Reel', price: 260, effect: 'reel', amount: 0.30, blurb: '+30% reel speed' },
  { name: 'Calm Hands', price: 90, effect: 'snap', amount: 0.18, blurb: '-18% snap risk' },
  { name: 'Steady Grip', price: 200, effect: 'snap', amount: 0.25, blurb: '-25% snap risk' },
  { name: 'Cliff Boots', price: 80, effect: 'deep', amount: 1, blurb: 'casts reach 1 tier higher' },
  { name: 'Rope Harness', price: 220, effect: 'deep', amount: 1, blurb: 'casts reach 1 tier higher' },
  { name: 'Market Charm', price: 110, effect: 'price', amount: 0.12, blurb: '+12% sale prices' },
  { name: 'Guild Seal', price: 280, effect: 'price', amount: 0.20, blurb: '+20% sale prices' },
  { name: 'Extra Cooler', price: 100, effect: 'casts', amount: 2, blurb: '+2 casts per day' },
  { name: 'Dawn Lantern', price: 180, effect: 'casts', amount: 3, blurb: '+3 casts per day' },
];

export const SPOTS = [
  { name: 'Lower Run', bias: [3, 2, 1, 0, 0], note: 'easy water' },
  { name: 'Fern Pool', bias: [1, 3, 2, 0, 0], note: 'trout mix' },
  { name: 'Salmon Steps', bias: [0, 1, 3, 2, 0], note: 'the leap' },
  { name: 'Crown Falls', bias: [0, 0, 1, 2, 3], note: 'giants above' },
];

export const MARKET_DAYS = [
  { label: 'DAY 1 · CALM MARKET', mult: [1.0, 1.0, 1.0, 1.0, 1.0], tide: 1 },
  { label: 'DAY 2 · SALMON DEMAND', mult: [0.9, 1.1, 1.35, 1.0, 0.9], tide: -1 },
  { label: 'DAY 3 · TROUT FESTIVAL', mult: [1.5, 1.2, 0.9, 0.85, 0.8], tide: 1 },
  { label: 'DAY 4 · CROWN BUYERS', mult: [0.8, 0.9, 1.1, 1.4, 1.6], tide: -1 },
  { label: 'DAY 5 · STORM PRICES', mult: [1.2, 1.25, 1.2, 1.15, 1.1], tide: 1 },
  { label: 'DAY 6 · MAW BOUNTY', mult: [0.85, 0.9, 1.0, 1.2, 1.9], tide: -1 },
  { label: 'DAY 7 · FINAL AUCTION', mult: [1.3, 1.3, 1.4, 1.5, 1.7], tide: 1 },
];

export const CONTRACT_GOAL = 2400;
export const CHAIN_MULTS = [1, 2, 4, 8];
