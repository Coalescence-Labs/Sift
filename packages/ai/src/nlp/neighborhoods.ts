export const SF_NEIGHBORHOODS = [
  "Mission",
  "Noe Valley",
  "SoMa",
  "Pacific Heights",
  "Inner Sunset",
  "Richmond",
  "Marina",
  "Hayes Valley",
  "Dogpatch",
  "Potrero Hill",
  "Nob Hill",
  "Russian Hill",
  "West Portal",
  "North Beach",
  "Financial District",
  "Bernal Heights",
  "Outer Sunset",
  "Castro",
] as const;

export type SfNeighborhood = (typeof SF_NEIGHBORHOODS)[number];
