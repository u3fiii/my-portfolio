import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUUpLeft, ArrowUUpRight, CaretUp, Cursor, FloppyDisk, FrameCorners, GridFour, Palette, SlidersHorizontal, X } from "@phosphor-icons/react";
import useTheme from "../hooks/useTheme.js";
import { editorEndpoint, editorHeaders } from "./DesignStyles.jsx";
import { properties, ruleKey, validValue } from "./rules.js";
import { inspect, readValue, selectElement } from "./selection.js";
import "./editor.css";

const emptyHistory = { past: [], present: null, future: [] };
const typography = ["color", "fontSize", "fontWeight", "fontFamily", "lineHeight", "letterSpacing", "textAlign"];
const appearance = ["background", "opacity", "borderColor", "borderWidth", "borderStyle", "radius"];
const spacing = ["width", "height", "gap", "itemSpacing", "paddingInline", "paddingBlock", "marginInline", "marginBlock"];
const fontNames = ["Article serif", "Article UI", "Site sans", "System"];

function IconButton({ label, children, ...props }) {
  return <button type="button" className="design-editor__icon-btn" title={label} aria-label={label} {...props}>{children}</button>;
}

function Property({ id, value, inherited, onChange, onReset }) {
  const prop = properties[id];
  const shown = value ?? inherited;
  const [field, setField] = useState(String(shown ?? ""));
  useEffect(() => setField(String(shown ?? "")), [shown]);
  const normalized = (next) => prop.type === "number" && next !== "" ? Number(next) : next;
  const edit = (next) => {
    setField(next);
    if (validValue(id, normalized(next))) onChange(id, normalized(next));
  };

  return (
    <div className="design-editor__property">
      <span>{prop.label}</span>
      <span className="design-editor__value">
        {prop.type === "select" ? (
          <select aria-label={prop.label} value={shown || ""} onChange={(event) => edit(event.target.value)}>
            <option value="" disabled>Default</option>
            {prop.choices.map((choice, index) => (
              <option value={choice} key={choice}>{id === "fontFamily" ? fontNames[index] : choice}</option>
            ))}
          </select>
        ) : (
          <>
            {prop.type === "color" ? (
              <input
                type="color"
                className="design-editor__swatch"
                aria-label={`Pick ${prop.label.toLowerCase()}`}
                value={/^#[0-9a-f]{6}/i.test(field) ? field.slice(0, 7) : "#000000"}
                onChange={(event) => edit(event.target.value)}
                style={field === "transparent" ? { opacity: 0.4 } : undefined}
              />
            ) : null}
            <input
              type={prop.type === "number" ? "number" : "text"}
              aria-label={prop.label}
              min={prop.min}
              max={prop.max}
              step={prop.step}
              placeholder={prop.type === "color" ? "Default" : "Auto"}
              spellCheck={false}
              value={field}
              onChange={(event) => edit(event.target.value)}
              onBlur={() => setField(String(shown ?? ""))}
              onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
            />
            {prop.unit ? <span className="design-editor__unit">{prop.unit}</span> : null}
          </>
        )}
      </span>
      <button
        type="button"
        className="design-editor__reset"
        disabled={value === undefined}
        onClick={() => onReset(id)}
        title={`Reset ${prop.label.toLowerCase()}`}
        aria-label={`Reset ${prop.label.toLowerCase()}`}
      >
        <ArrowUUpLeft size={12} />
      </button>
    </div>
  );
}

function Outline({ target, title, preview }) {
  const frame = useRef(null);
  useEffect(() => {
    if (!target || !frame.current) return;
    let animation;
    let last = "";
    const update = () => {
      const node = frame.current;
      if (!node) return;
      const rect = target.getBoundingClientRect();
      node.hidden = !target.isConnected || rect.width === 0 || rect.height === 0;
      const geometry = `${rect.left},${rect.top},${rect.width},${rect.height}`;
      if (!node.hidden && geometry !== last) {
        node.style.transform = `translate(${rect.left}px, ${rect.top}px)`;
        node.style.width = `${rect.width}px`;
        node.style.height = `${rect.height}px`;
        last = geometry;
      }
      animation = requestAnimationFrame(update);
    };
    update();
    return () => cancelAnimationFrame(animation);
  }, [target]);

  return target ? <div ref={frame} className={`design-editor__outline${preview ? " is-preview" : ""}`} aria-hidden="true"><span>{title}</span></div> : null;
}

function clampPosition(x, y, panel) {
  return {
    x: Math.max(8, Math.min(x, window.innerWidth - panel.offsetWidth - 8)),
    y: Math.max(8, Math.min(y, window.innerHeight - panel.offsetHeight - 8)),
  };
}

export default function Editor({ route, snapshot, onDraft, onSaved }) {
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [scope, setScope] = useState("element");
  const [theme, setTheme] = useState("all");
  const { theme: previewTheme, setTheme: setPreviewTheme } = useTheme();
  const [history, setHistory] = useState(emptyHistory);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [position, setPosition] = useState(null);
  const panel = useRef(null);
  const grip = useRef(null);
  const rules = history.present ?? snapshot.rules;
  const dirty = JSON.stringify(rules) !== JSON.stringify(snapshot.rules);
  const element = selected?.element;
  const info = selected?.info;
  const busy = saving || !snapshot.revision;
  const target = info ? {
    scope, theme,
    ...(scope === "site" ? {} : { route }),
    target: scope === "element" ? info.target : info.key,
    ...(scope === "element" && info.chapter ? { chapter: info.chapter } : {}),
  } : null;
  const key = target ? ruleKey(target) : "";
  const values = rules.find((rule) => ruleKey(rule) === key)?.values ?? {};
  const matches = info?.selector ? [...document.querySelectorAll(info.selector)].filter((node) => !node.closest("[data-design-editor]")).length : 0;

  useLayoutEffect(() => { onDraft(dirty ? rules : null); }, [dirty, onDraft, rules]);

  useEffect(() => {
    setSelected(null);
    setHovered(null);
    setPicking(false);
  }, [route]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!open) return;
    const resize = () => {
      if (panel.current) setPosition((previous) => previous ? clampPosition(previous.x, previous.y, panel.current) : previous);
    };
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [open]);

  function choose(node) {
    if (!(node instanceof Element)) return;
    const next = selectElement(node);
    if (!next) return;
    const details = inspect(next);
    setSelected({
      element: next,
      info: details,
      original: Object.fromEntries(Object.entries(properties).map(([id, prop]) => [id, readValue(next, id, prop)])),
    });
    setScope(details.key ? "page" : "element");
    setHovered(null);
    setPicking(false);
    setStatus("");
  }

  useEffect(() => {
    if (!open || !picking) return;
    const html = document.documentElement;
    html.dataset.visualPicking = "true";
    const move = (event) => {
      const node = event.target instanceof Element ? selectElement(event.target) : null;
      setHovered((previous) => previous === node ? previous : node);
    };
    const click = (event) => {
      if (!(event.target instanceof Element) || !selectElement(event.target)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      choose(event.target);
    };
    document.addEventListener("pointermove", move, true);
    document.addEventListener("click", click, true);
    return () => {
      delete html.dataset.visualPicking;
      document.removeEventListener("pointermove", move, true);
      document.removeEventListener("click", click, true);
    };
  }, [open, picking]);

  function undo() {
    setHistory((state) => state.past.length ? {
      past: state.past.slice(0, -1), present: state.past.at(-1), future: [state.present, ...state.future],
    } : state);
  }

  function redo() {
    setHistory((state) => state.future.length ? {
      past: [...state.past, state.present], present: state.future[0], future: state.future.slice(1),
    } : state);
  }

  function closeEditor() {
    if (saving) return;
    setOpen(false);
    setPicking(false);
    setHovered(null);
    setSelected(null);
    setHistory(emptyHistory);
    setStatus("");
  }

  async function save() {
    if (!dirty || busy) return;
    setSaving(true);
    setStatus("");
    try {
      const response = await fetch(editorEndpoint, {
        method: "PUT",
        headers: { ...editorHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ rules, revision: snapshot.revision }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      onSaved({ rules, revision: result.revision });
      setHistory(emptyHistory);
      setStatus("Saved to the project.");
    } catch (error) {
      setStatus(error.message || "Couldn't save the styles.");
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    const keydown = (event) => {
      if (event.altKey && event.shiftKey && event.code === "KeyD") {
        event.preventDefault();
        if (open) closeEditor();
        else { setOpen(true); setPicking(false); }
        return;
      }
      if (!open) return;
      if (event.key === "Escape") {
        if (picking) { setPicking(false); setHovered(null); }
        else { closeEditor(); }
      }
      if (!(event.metaKey || event.ctrlKey)) return;
      if (event.code === "KeyS" && dirty) { event.preventDefault(); void save(); }
      if (!saving && event.code === "KeyZ" && !event.target.matches?.("input,textarea")) {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });

  function change(id, value) {
    if (!target || busy) return;
    const propertyTarget = properties[id].type === "color" ? { ...target, theme: previewTheme } : target;
    const propertyKey = ruleKey(propertyTarget);
    setStatus("");
    setHistory((state) => {
      const current = state.present ?? snapshot.rules;
      const previous = current.find((rule) => ruleKey(rule) === propertyKey);
      if (previous?.values[id] === value) return state;
      const nextValues = { ...previous?.values };
      if (value === undefined) delete nextValues[id];
      else nextValues[id] = value;
      const present = current.filter((rule) => rule !== previous);
      if (Object.keys(nextValues).length) present.push({ ...propertyTarget, values: nextValues });
      return { past: [...state.past.slice(-79), current], present, future: [] };
    });
  }

  function dragStart(event) {
    if (event.button !== 0 || event.target.closest("button")) return;
    const rect = panel.current.getBoundingClientRect();
    grip.current = { x: event.clientX - rect.x, y: event.clientY - rect.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function dragMove(event) {
    if (!grip.current) return;
    setPosition(clampPosition(event.clientX - grip.current.x, event.clientY - grip.current.y, panel.current));
  }

  function propertiesFor(ids) {
    return ids.map((id) => (
      <Property
        key={`${key}:${previewTheme}:${info.chapter ?? ""}:${info.target}:${id}`}
        id={id}
        value={properties[id].type === "color" ? rules.find((rule) => ruleKey(rule) === ruleKey({ ...target, theme: previewTheme }))?.values[id] : values[id]}
        inherited={selected.original[id]}
        onChange={change}
        onReset={(property) => change(property, undefined)}
      />
    ));
  }

  return (
    <div data-design-editor="" className="design-editor" data-lenis-prevent>
      {!open ? (
        <button type="button" className="design-editor__launch" onClick={() => { setOpen(true); setPicking(false); }} title="Visual editor (Alt + Shift + D)">
          <SlidersHorizontal size={17} /> <span>Edit design</span>{dirty ? <i aria-label="Unsaved changes" /> : null}
        </button>
      ) : (
        <>
          <Outline target={picking ? hovered : element} title={picking ? hovered?.localName : info?.title} preview={picking} />
          <aside ref={panel} className="design-editor__panel" aria-label="Visual editor" style={position ? { left: position.x, top: position.y, right: "auto" } : undefined}>
            <header className="design-editor__header" onPointerDown={dragStart} onPointerMove={dragMove} onLostPointerCapture={() => { grip.current = null; }}>
              <span className="design-editor__grip" aria-hidden="true">⠿</span>
              <strong>Visual editor</strong>
              <IconButton label="Undo" onClick={undo} disabled={saving || !history.past.length}><ArrowUUpLeft size={16} /></IconButton>
              <IconButton label="Redo" onClick={redo} disabled={saving || !history.future.length}><ArrowUUpRight size={16} /></IconButton>
              <IconButton label="Close editor" onClick={closeEditor} disabled={saving}><X size={15} /></IconButton>
            </header>
            <div className="design-editor__toolbar">
              <button type="button" aria-pressed={picking} className="design-editor__pick" onClick={() => { setPicking(!picking); setHovered(null); }}>
                <Cursor size={16} /> {picking ? "Click an element" : "Pick element"}
              </button>
              <IconButton label="Select parent" disabled={!element || element.parentElement?.id === "root"} onClick={() => choose(element?.parentElement)}><CaretUp size={17} /></IconButton>
              <IconButton label="Edit page background" onClick={() => choose(document.querySelector('[data-design-layer="page-background"]'))}><Palette size={17} /></IconButton>
            </div>
            <fieldset className="design-editor__body" disabled={busy}>
              {info ? (
                <>
                  <div className="design-editor__selection">
                    <div className="design-editor__selection-head"><FrameCorners size={15} /><strong>{info.title}</strong><span>{element.localName}</span></div>
                    {info.excerpt ? <p>{info.excerpt}</p> : null}
                    <div className="design-editor__scope">
                      <label>Apply to
                        <select value={scope} onChange={(event) => { setScope(event.target.value); setStatus(""); }}>
                          <option value="element">This element</option>
                          {info.key ? <><option value="page">Matching on this page ({matches})</option><option value="site">Matching across site</option></> : null}
                        </select>
                      </label>
                      <label>Theme
                        <select value={theme} onChange={(event) => setTheme(event.target.value)}>
                          <option value="all">Both</option><option value="light">Light</option><option value="dark">Dark</option>
                        </select>
                      </label>
                    </div>
                    <p>Colors apply to the current {previewTheme} theme.</p>
                    {theme !== "all" && theme !== previewTheme ? (
                      <button type="button" className="design-editor__theme-preview" onClick={() => setPreviewTheme(theme)}>
                        Switch preview to {theme}
                      </button>
                    ) : null}
                  </div>
                  {info.text ? <section><h3>Typography</h3>{propertiesFor(typography)}</section> : null}
                  <section><h3>Appearance</h3>{propertiesFor(appearance)}</section>
                  <section><h3>Layout</h3>{propertiesFor(spacing.filter((id) => {
                    if (id === "gap") return info.gridOrFlex;
                    if (id === "itemSpacing") return info.list && !info.gridOrFlex;
                    if (id === "width" || id === "height") return info.layout;
                    return true;
                  }))}</section>
                </>
              ) : (
                <div className="design-editor__empty"><GridFour size={29} weight="light" /><strong>Select something to edit</strong><p>Pick text, a card or a layout to see its controls.</p></div>
              )}
            </fieldset>
            <footer className="design-editor__footer">
              <p role="status">{status || snapshot.error || (dirty ? "Unsaved changes" : "Local preview")}</p>
              <div>
                {dirty && <button type="button" disabled={saving} className="design-editor__discard" onClick={() => { setHistory(emptyHistory); setStatus("Draft discarded."); }}>Discard</button>}
                <button type="button" disabled={!dirty || busy} className="design-editor__save" onClick={save}><FloppyDisk size={15} />{saving ? "Saving…" : "Save"}</button>
              </div>
            </footer>
          </aside>
        </>
      )}
    </div>
  );
}
