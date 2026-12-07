import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import committedRules from "./overrides.json";
import { cssForRules } from "./rules.js";

const Editor = import.meta.env.DEV ? lazy(() => import("./Editor.jsx")) : null;
const loopback = () => ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

export const editorEndpoint = "/__portfolio-design";
export const editorHeaders = { "X-Portfolio-Design": "1" };

export default function DesignStyles() {
  const { pathname } = useLocation();
  const route = pathname.replace(/\/+$/, "") || "/";
  const [snapshot, setSnapshot] = useState({ rules: committedRules, revision: null });
  const [draft, setDraft] = useState(null);
  const local = Editor && loopback();

  useEffect(() => {
    if (!local) return;
    const controller = new AbortController();
    fetch(editorEndpoint, { headers: editorHeaders, signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Couldn’t load saved styles.")))
      .then(setSnapshot)
      .catch((error) => {
        if (!controller.signal.aborted) setSnapshot((previous) => ({ ...previous, error: error.message }));
      });
    return () => controller.abort();
  }, [local]);

  useLayoutEffect(() => {
    document.documentElement.dataset.visualRoute = route;
    return () => { delete document.documentElement.dataset.visualRoute; };
  }, [route]);

  return (
    <>
      <style>{cssForRules(draft ?? snapshot.rules)}</style>
      {local ? (
        <Suspense fallback={null}>
          <Editor route={route} snapshot={snapshot} onDraft={setDraft} onSaved={setSnapshot} />
        </Suspense>
      ) : null}
    </>
  );
}
