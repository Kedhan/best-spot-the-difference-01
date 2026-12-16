// Twin Harbor Market — level definitions.
// Every toggleable detail of the harbor scene is a "feature" with two variants (0 = original,
// 1 = twin). A level picks 7 features to flip in the twin panel; the rest render identically.
// Positions are in panel coordinates (612 x 640) and double as click targets.

export const PANEL_W = 612;
export const PANEL_H = 640;

export const FEATURES = {
  sunGlasses:     { x: 88,  y: 84,  r: 56, label: "the sun got sunglasses" },
  cloudPuff:      { x: 336, y: 62,  r: 60, label: "a cloud drifted away" },
  birds:          { x: 472, y: 72,  r: 58, label: "one gull flew off" },
  lanternGap:     { x: 306, y: 172, r: 44, label: "a lantern went missing" },
  clock:          { x: 196, y: 182, r: 46, label: "the clock tells a new time" },
  lighthouseBand: { x: 522, y: 222, r: 50, label: "the lighthouse changed its stripes" },
  windowLit:      { x: 86,  y: 266, r: 44, label: "a window went dark" },
  teaSign:        { x: 500, y: 316, r: 52, label: "the shop sign changed" },
  balloon:        { x: 408, y: 292, r: 46, label: "the balloon floated away" },
  awningColor:    { x: 110, y: 364, r: 66, label: "the awning changed color" },
  fruitColor:     { x: 546, y: 412, r: 56, label: "oranges became apples" },
  signNumber:     { x: 306, y: 477, r: 48, label: "the fish price changed" },
  crateCount:     { x: 60,  y: 424, r: 50, label: "a crate vanished" },
  sailColor:      { x: 178, y: 528, r: 62, label: "the sail changed color" },
  flagPattern:    { x: 466, y: 466, r: 48, label: "the boat flag lost its stripes" },
  cat:            { x: 548, y: 468, r: 44, label: "the dock cat changed color" },
  hullStripe:     { x: 460, y: 600, r: 62, label: "the hull stripe changed color" },
  starfish:       { x: 216, y: 490, r: 40, label: "the starfish crawled off" },
};

export const LEVELS = [
  {
    name: "Level 1 · Morning Market",
    theme: "day",
    seconds: 180,
    diffs: ["sunGlasses", "birds", "awningColor", "signNumber", "fruitColor", "sailColor", "cat"],
  },
  {
    name: "Level 2 · Sunset Stalls",
    theme: "sunset",
    seconds: 165,
    diffs: ["lanternGap", "clock", "lighthouseBand", "teaSign", "balloon", "crateCount", "flagPattern"],
  },
  {
    name: "Level 3 · Night Fair",
    theme: "night",
    seconds: 150,
    diffs: ["cloudPuff", "windowLit", "awningColor", "signNumber", "starfish", "cat", "hullStripe"],
  },
];
