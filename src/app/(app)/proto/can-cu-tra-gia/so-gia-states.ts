/** Fixed states of the «So giá» tab for screenshots: full, loading, nothing to compare, one unit, a failed read, no bedrooms. */
export const SO_GIA_STATES = ["du", "tai", "trong", "mot", "loi", "phong-ngu"] as const;
export type SoGiaState = (typeof SO_GIA_STATES)[number];
