// World positions along the river (z runs upstream, away from the guest).
export const PLACE = { title: -35, cottages: -150, raft: -246, pool: -330, mandap: -415, camp: -500 };
export const PORTRAIT = () => innerWidth / innerHeight < 0.8;
// Phones get fewer trees and rocks.
export const SMALL = Math.min(screen.width, screen.height) < 700 || innerWidth < 700;
export const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
