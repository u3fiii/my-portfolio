/** URL helpers — use these instead of hard-coded paths. */

export const ROUTES = {
  home: "/",
  projects: "/#projects",
};

const CASE_STUDY_PATHS = {
  "asan-insurance": "/case-studies/asan-insurance",
  "price-signal": "/case-studies/price-signal",
  "bitpin-deposit": "/case-studies/bitpin-deposit",
  "pindo-secure-purchase": "/case-studies/pindo-secure-purchase",
  "bitpin-motion": "/case-studies/motion-design",
  "wallgold-bnpl": "/case-studies/wallgold-bnpl",
  wander: "/games/wander",
  mote: "/games/mote",
};

export const CASE_STUDY_TITLES = {
  "price-signal": "Price Signal",
  "bitpin-deposit": "Bitpin — Deposit Flow Redesign",
  "pindo-secure-purchase": "Pindo — Secure Purchase",
  "motion-design": "Motion in the Interface",
  "wallgold-bnpl": "WallGold — Gold-Backed BNPL",
};

export function workDetailPath(id) {
  return CASE_STUDY_PATHS[id] ?? `/work/${id}`;
}

export function caseStudyPath(slug) {
  return `/case-studies/${slug}`;
}
