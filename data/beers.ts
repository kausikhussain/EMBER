export type Beer = {
  id: "ember" | "tide" | "nightjar" | "golden-hour" | "haze" | "kokum";
  name: string;
  short: string;
  style: string;
  abv: string;
  ibu: number;
  price: number;
  serve: number;
  accent: string;
  deep: string;
  label: string;
  liquid: string;
  motif: string;
  ingredients: string[];
  description: string;
  tasting: { title: string; copy: string; tone: string }[];
  marks: { text: string; note: string }[];
};

export const beers: Beer[] = [
  { id: "ember", name: "Ember", short: "EMBER", style: "West Coast IPA", abv: "6.5%", ibu: 62, price: 240, serve: 5, accent: "#d23a22", deep: "#702014", label: "#da381b", liquid: "#b65b20", motif: "sunrays", ingredients: ["hop", "grapefruit", "malt"], description: "Our loudest can. Piney resin up front, a flash of grapefruit, and a bitterness that knows exactly when to leave.", tasting: [{ title: "Grapefruit", copy: "Pithy citrus from a heavy whirlpool of Citra.", tone: "#ffab5a" }, { title: "Pine resin", copy: "Mosaic dry-hop, sticky and green.", tone: "#2c713d" }, { title: "Toasted malt", copy: "A thin crust of caramel to hold it all up.", tone: "#19130f" }], marks: [{ text: "Our loudest can.", note: "No inside voices in this one." }, { text: "flash of grapefruit", note: "Citra carries the pith." }, { text: "hop bill first", note: "As it should be." }] },
  { id: "tide", name: "Tide", short: "TIDE", style: "Coastal Lager", abv: "4.8%", ibu: 18, price: 190, serve: 3, accent: "#2457d6", deep: "#102d76", label: "#1f56d5", liquid: "#dbc95d", motif: "waves", ingredients: ["lime", "sea salt", "grain"], description: "Lagered for six slow weeks and finished with a pinch of sea salt. Clean, cold and gone before you notice.", tasting: [{ title: "Sea spray", copy: "A tiny mineral snap that wakes the palate.", tone: "#4ba0e6" }, { title: "Lime peel", copy: "Bright bitterness, never a squeeze too far.", tone: "#c7dc4f" }, { title: "Cracker malt", copy: "Crisp, pale and ready for another round.", tone: "#f4d26b" }], marks: [{ text: "six slow weeks", note: "Patience tastes clean." }, { text: "pinch of sea salt", note: "A little coastline in every can." }, { text: "cold and gone", note: "The best kind of disappearing act." }] },
  { id: "nightjar", name: "Nightjar", short: "NIGHTJAR", style: "Coffee Oat Stout", abv: "7.2%", ibu: 35, price: 260, serve: 9, accent: "#c9962f", deep: "#241b13", label: "#171410", liquid: "#39251a", motif: "stars", ingredients: ["coffee", "cacao", "oat"], description: "A midnight pour with fresh coffee, cocoa nib and a woolly oat finish. Dark enough to stay awhile.", tasting: [{ title: "Roast", copy: "Coffee that smells like the first bar opens.", tone: "#4b2d20" }, { title: "Cacao", copy: "Dry nib bitterness with a velvet tail.", tone: "#7b4a28" }, { title: "Oat", copy: "Soft edges, no sleepy sweetness.", tone: "#e2cf9e" }], marks: [{ text: "midnight pour", note: "The moon is optional." }, { text: "fresh coffee", note: "Roasted nearby, brewed loud." }, { text: "stay awhile", note: "No rush on the dark side." }] },
  { id: "golden-hour", name: "Golden Hour", short: "GOLDEN HOUR", style: "Czech Pilsner", abv: "5.0%", ibu: 32, price: 200, serve: 4, accent: "#e9a800", deep: "#76510a", label: "#efb600", liquid: "#e2b529", motif: "rays", ingredients: ["hop", "barley", "lemon"], description: "Soft water, Saaz snap and a field of pale malt. The long way to a bright finish.", tasting: [{ title: "Saaz", copy: "Spice, grass and a gentle snap.", tone: "#3f7f35" }, { title: "Lemon", copy: "A sunlit zest right at the edge.", tone: "#f7e261" }, { title: "Barley", copy: "Pale malt with all the room it needs.", tone: "#e9be65" }], marks: [{ text: "Saaz snap", note: "The Czech classic." }, { text: "pale malt", note: "Simple never means plain." }, { text: "bright finish", note: "See you at sunset." }] },
  { id: "haze", name: "Haze", short: "HAZE", style: "Mango NEIPA", abv: "6.8%", ibu: 25, price: 250, serve: 6, accent: "#ff7a45", deep: "#9d3625", label: "#ff7945", liquid: "#e59a3b", motif: "halftone", ingredients: ["mango", "hop", "oat"], description: "Mango in the nose, soft citrus in the middle and just enough haze to lose your bearings happily.", tasting: [{ title: "Mango", copy: "Sun-warm fruit, not smoothie sweet.", tone: "#ffb64e" }, { title: "Soft citrus", copy: "A plush, pillowy zip.", tone: "#f5de57" }, { title: "Hops", copy: "All perfume, no elbowing.", tone: "#5c8d2b" }], marks: [{ text: "Mango in the nose", note: "Say hello before the first sip." }, { text: "soft citrus", note: "The cloudy bit is the good bit." }, { text: "lose your bearings", note: "A very pleasant detour." }] },
  { id: "kokum", name: "Kokum", short: "KOKUM", style: "Pink-Salt Sour", abv: "4.2%", ibu: 8, price: 220, serve: 4, accent: "#9b2f7c", deep: "#4e1641", label: "#822269", liquid: "#c94b6e", motif: "rings", ingredients: ["kokum", "pink salt", "berry"], description: "Tart kokum, a wink of pink salt and a berry-bright finish that makes your cheeks pull in.", tasting: [{ title: "Kokum", copy: "Tangy, dark-fruited and proudly local.", tone: "#6c1c55" }, { title: "Pink salt", copy: "A tiny mineral curve through the sour.", tone: "#ffadbd" }, { title: "Berry", copy: "A quick bright finish, then a grin.", tone: "#b91a54" }], marks: [{ text: "Tart kokum", note: "A proper pucker." }, { text: "wink of pink salt", note: "Just enough to make it sing." }, { text: "cheeks pull in", note: "That is the point." }] }
];

export const formatINR = (value: number) => `₹${new Intl.NumberFormat("en-IN").format(value)}`;
/** 12% off, rounded up to the next price ending in 9, using whole-rupee integer arithmetic. */
export const packPrice = (subtotal: number) => {
  if (!Number.isSafeInteger(subtotal) || subtotal <= 0) return 0;
  return Math.ceil((subtotal * 88 + 100) / 1000) * 10 - 1;
};
