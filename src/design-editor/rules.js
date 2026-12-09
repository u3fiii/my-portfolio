const number = (label, css, min, max, unit = "px", step = 1) => ({ label, css, min, max, unit, step, type: "number" });
const color = (label, css) => ({ label, css, type: "color" });
const options = (label, css, choices) => ({ label, css, choices, type: "select" });

export const properties = {
  color: color("Text color", "color"),
  fontSize: number("Font size", "font-size", 6, 200),
  fontWeight: options("Weight", "font-weight", ["300", "400", "500", "600", "700", "800", "900"]),
  fontFamily: options("Typeface", "font-family", ["var(--font-case-body)", "var(--font-case-ui)", "var(--font-sans)", "system-ui"]),
  lineHeight: number("Line height", "line-height", 6, 240, "px", 0.5),
  letterSpacing: number("Tracking", "letter-spacing", -12, 24, "px", 0.1),
  textAlign: options("Alignment", "text-align", ["start", "center", "end", "left", "right", "justify"]),
  background: color("Fill", "background-color"),
  opacity: number("Opacity", "opacity", 0, 100, "%"),
  borderColor: color("Stroke color", "border-color"),
  borderWidth: number("Stroke width", "border-width", 0, 24),
  borderStyle: options("Stroke style", "border-style", ["none", "solid", "dashed", "dotted"]),
  radius: number("Corner radius", "border-radius", 0, 160),
  width: number("Width", "width", 0, 2000),
  height: number("Height", "height", 0, 2000),
  gap: number("Gap", "gap", 0, 240),
  itemSpacing: number("Item spacing", "margin-block-start", 0, 240),
  paddingInline: number("Padding horizontal", "padding-inline", 0, 240),
  paddingBlock: number("Padding vertical", "padding-block", 0, 240),
  marginInline: number("Margin horizontal", "margin-inline", -100, 240),
  marginBlock: number("Margin vertical", "margin-block", -100, 240),
};

export const groups = {
  articleTitle: ["Article titles", ".case-study__title"],
  articleDeck: ["Article intros", ".case-study__deck"],
  articleEyebrow: ["Article eyebrows", ".case-study__eyebrow"],
  chapterTitle: ["Chapter titles", ".case-study__h2"],
  subsectionTitle: ["Subsection titles", ".case-study__h3"],
  articleBody: ["Article paragraphs", "p.case-study__body:not(.font-semibold)"],
  quote: ["Pull quotes", ".case-study__quote"],
  figureTitle: ["Figure titles", ".cs-viz__title,.case-study-phones__title"],
  figureKicker: ["Figure kickers", ".cs-viz__kicker"],
  figureCaption: ["Figure captions", ".cs-viz__caption,.cs-figure figcaption"],
  screenLabel: ["Phone labels", ".case-study-phones__row--labeled > div > p:first-child,.case-study-phone-sequence__label"],
  phoneRow: ["Rows of phone mockups", ".case-study-phones__row"],
  phoneBezel: ["Phone frames", ".mockup-phone__bezel"],
  depositMethod: ["Deposit method cards", ".bitpin-method-row"],
  factCard: ["Fact cards", ".cs-fact-card"],
  factLabel: ["Fact labels", ".cs-fact-card dt"],
  factValue: ["Fact values", ".cs-fact-card dd"],
  facts: ["Fact card grids", ".cs-facts"],
  callout: ["Article callouts", ".cs-callout"],
  relatedCard: ["Related work cards", ".case-study-related-card"],
  pageBackground: ["Site backgrounds", '[data-design-layer="page-background"]'],
};

export const validValue = (key, value) => {
  const prop = Object.hasOwn(properties, key) && properties[key];
  if (!prop) return false;
  if (prop.type === "number") return typeof value === "number" && Number.isFinite(value) && value >= prop.min && value <= prop.max;
  if (prop.type === "color") return typeof value === "string" && /^(?:#[0-9a-f]{6}(?:[0-9a-f]{2})?|transparent)$/i.test(value);
  return prop.choices.includes(value);
};

const pathPattern = /^(?:[a-z][a-z0-9-]*:nth-of-type\([1-9]\d{0,3}\))(?: > [a-z][a-z0-9-]*:nth-of-type\([1-9]\d{0,3}\))*$/;
const routePattern = /^\/(?:[a-zA-Z0-9_%.-]+(?:\/[a-zA-Z0-9_%.-]+)*\/?)?$/;
const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

export function validRules(rules) {
  return Array.isArray(rules) && rules.length <= 350 && rules.every((rule) => {
    if (!isRecord(rule) || !["site", "page", "element"].includes(rule.scope) || !["all", "light", "dark"].includes(rule.theme)) return false;
    if (rule.scope !== "site" && (typeof rule.route !== "string" || rule.route.length > 200 || !routePattern.test(rule.route))) return false;
    if (rule.scope === "element") {
      if (typeof rule.target !== "string" || rule.target.length > 700) return false;
      if (rule.target !== ":root" && !pathPattern.test(rule.target)) return false;
      if (rule.chapter !== undefined && (typeof rule.chapter !== "string" || rule.chapter.length > 150 || /[\u0000-\u001f]/.test(rule.chapter))) return false;
    } else if (!Object.hasOwn(groups, rule.target)) return false;
    if (!isRecord(rule.values)) return false;
    const entries = Object.entries(rule.values);
    return entries.length > 0 && entries.every(([key, value]) => validValue(key, value));
  });
}

export function ruleKey({ scope, route, target, chapter, theme }) {
  return JSON.stringify([scope, scope === "site" ? "" : route, target, chapter ?? "", theme]);
}

const cssString = (value) => '"' + value.replace(/["\\]/g, "\\$&") + '"';

function selectors(rule) {
  const theme = rule.theme === "all" ? "" : rule.theme === "dark" ? ".dark" : ":not(.dark)";
  const page = rule.scope === "site" ? "" : `[data-visual-route=${cssString(rule.route)}]`;
  const root = `html${theme}${page}`;
  if (rule.scope !== "element") return groups[rule.target][1].split(",").map((selector) => `${root} ${selector}`);
  const anchor = rule.chapter ? `[data-chapter=${cssString(rule.chapter)}]` : "#root";
  return [`${root} ${anchor}${rule.target === ":root" ? "" : " > " + rule.target}`];
}

export function cssForRules(rules) {
  if (!validRules(rules)) return "";
  const rank = { site: 0, page: 1, element: 2 };
  return [...rules].sort((a, b) => rank[a.scope] - rank[b.scope] || Number(a.theme !== "all") - Number(b.theme !== "all")).flatMap((rule) => {
    const targets = selectors(rule);
    return Object.entries(rule.values).map(([key, value]) => {
      const prop = properties[key];
      const suffix = key === "itemSpacing" ? " > li + li" : "";
      const selector = targets.map((target) => `:where(${target}${suffix}):not(#design-editor-specificity)`).join(", ");
      return `${selector} { ${prop.css}: ${value}${prop.unit ?? ""} !important; }`;
    });
  }).join("\n");
}
