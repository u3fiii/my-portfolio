import { workDetailPath } from "../routes/paths.js";
import { uiThumbnail } from "./uiCovers.js";

/** Homepage work grid — single source for Projects section and related links. */
export const WORK_CARDS = [
  {
    id: "price-signal",
    filter: "case-study",
    tag: "Case Study · Sheypoor",
    title: "Price Signal",
    description:
      "How Sheypoor helped buyers and sellers find fair ground in a volatile market.",
    href: workDetailPath("price-signal"),
    external: false,
    comingSoon: false,
    ...uiThumbnail("price"),
  },
  {
    id: "bitpin-deposit",
    filter: "case-study",
    tag: "Case Study · 2024",
    title: "Deposit Flow",
    description:
      "How Bitpin's first usability study revealed a trust gap shaped outside the product.",
    href: workDetailPath("bitpin-deposit"),
    external: false,
    comingSoon: false,
    ...uiThumbnail("deposit"),
  },
  {
    id: "pindo-secure-purchase",
    filter: "case-study",
    tag: "Case Study · Pindo",
    title: "Secure Purchase",
    description:
      "How clearer checkout, delivery updates, and returns helped more orders reach a confirmed purchase, from 10% to 23% of carts.",
    href: workDetailPath("pindo-secure-purchase"),
    external: false,
    comingSoon: false,
    ...uiThumbnail("purchase"),
  },
  {
    id: "bitpin-motion",
    filter: "article",
    tag: "Article · Motion design",
    title: "Motion in the Interface",
    description:
      "Explore my animations for Edunigo and Bitpin, from illustrated Lottie loops to logo reveals and app launches.",
    href: workDetailPath("bitpin-motion"),
    external: false,
    comingSoon: false,
    ...uiThumbnail("motion"),
  },
  {
    id: "wander",
    filter: "game",
    tag: "Game · Web / Three.js",
    title: "Wander",
    description: "An arcade drive around a tiny living planet, built for keyboard, touch and gamepad.",
    href: workDetailPath("wander"),
    external: false,
    comingSoon: false,
    image: "/images/games/wander-editorial.jpg",
  },
  {
    id: "mote",
    filter: "game",
    tag: "Game · Godot",
    title: "Mote",
    description: "A small silhouette platformer about movement, atmosphere and a shifting world of colour.",
    href: workDetailPath("mote"),
    external: false,
    comingSoon: false,
    image: "/images/games/lana-editorial.jpg",
  },
  {
    id: "designing-for-low-trust",
    filter: "article",
    tag: "Article",
    title: "Designing for Low Trust",
    description:
      "Notes on building products for users who expect the system to fail them — and how small signals earn it back.",
    href: "#",
    external: true,
    comingSoon: true,
    ...uiThumbnail("trust"),
  },
  {
    id: "verified-listings",
    filter: "case-study",
    tag: "Case Study",
    title: "Verified Listings",
    description:
      "A trust badge that cut scam reports — and why we almost shipped the wrong version.",
    href: "#",
    external: true,
    comingSoon: true,
    ...uiThumbnail("verified"),
  },

];

export function getRelatedWorkCards(excludeId, limit = 3) {
  return WORK_CARDS.filter((card) => card.id !== excludeId).slice(0, limit);
}
