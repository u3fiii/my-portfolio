import { groups } from "./rules.js";

const textTags = "h1,h2,h3,h4,h5,h6,p,span,dt,dd,figcaption,label,blockquote,small,strong,em";
const groupEntries = Object.entries(groups);

export function selectElement(focused) {
  const element = focused.closest("svg")?.parentElement ?? focused;
  if (!element.closest("#root") || element.closest("[data-design-editor]")) return null;
  return element;
}

export function inspect(element) {
  const semantic = groupEntries.find(([, [, selector]]) => element.matches(selector));
  const tag = element.localName;
  const text = element.matches(textTags) || (element.matches("a,button,li") && Boolean(element.innerText.trim()) &&
    !element.querySelector("div,article,section,h2,h3,img"));
  const layout = !text || element.matches("a,button,li,blockquote");
  const list = element.matches("ul,ol");
  const display = getComputedStyle(element).display;
  const chapter = element.closest("[data-chapter]");
  const anchor = chapter ?? document.getElementById("root");
  const path = [];
  for (let cursor = element; cursor && cursor !== anchor; cursor = cursor.parentElement) {
    let index = 1;
    for (let sibling = cursor.previousElementSibling; sibling; sibling = sibling.previousElementSibling) {
      if (sibling.localName === cursor.localName) index += 1;
    }
    path.unshift(`${cursor.localName}:nth-of-type(${index})`);
  }
  return {
    key: semantic?.[0],
    family: semantic?.[1][0],
    selector: semantic?.[1][1],
    target: path.join(" > ") || ":root",
    chapter: chapter?.dataset.chapter,
    title: semantic?.[1][0] ?? (list ? "List" : ({ img: "Image", button: "Button", a: "Link", p: "Paragraph", section: "Section" })[tag] ?? (text ? "Text" : "Container")),
    excerpt: text ? element.textContent.trim().replace(/\s+/g, " ").slice(0, 62) : "",
    text,
    layout,
    list,
    gridOrFlex: /flex|grid/.test(display),
  };
}

let colorCanvas;

function colorValue(value) {
  if (!value || value === "transparent") return value;
  const match = /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/.exec(value);
  let channels;
  if (match) {
    channels = [...match.slice(1, 4).map(Number), Math.round(Number(match[4] ?? 1) * 255)];
  } else {
    colorCanvas ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!colorCanvas || !CSS.supports("color", value)) return "";
    colorCanvas.clearRect(0, 0, 1, 1);
    colorCanvas.fillStyle = value;
    colorCanvas.fillRect(0, 0, 1, 1);
    channels = Array.from(colorCanvas.getImageData(0, 0, 1, 1).data);
  }
  if (channels[3] === 0) return "transparent";
  if (channels[3] === 255) channels.pop();
  return "#" + channels.map((channel) => channel.toString(16).padStart(2, "0")).join("");
}

export function readValue(element, key, prop) {
  const target = key === "itemSpacing" ? element.querySelector(":scope > li + li") : element;
  if (!target) return "";
  const value = getComputedStyle(target).getPropertyValue(prop.css);
  if (prop.type === "color") return colorValue(value);
  if (prop.type === "select") return prop.choices.includes(value) ? value : "";
  const number = parseFloat(value);
  if (!Number.isFinite(number)) return "";
  return Math.round(number * (key === "opacity" ? 10000 : 100)) / 100;
}
