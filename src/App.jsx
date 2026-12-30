import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/layout/Header.jsx";
import PageBackground from "./components/layout/PageBackground.jsx";
import ScrollRestoration from "./components/layout/ScrollRestoration.jsx";
import { LenisProvider } from "./hooks/useLenis.jsx";
import DesignStyles from "./design-editor/DesignStyles.jsx";
import SiteScrollThumb from "./components/layout/SiteScrollThumb.jsx";
import PageSkeleton from "./components/layout/PageSkeleton.jsx";
import { playUiSound } from "./lib/uiSounds.js";

import { pageLoaders } from "./routes/pageLoaders.js";
import { workDetailPath } from "./routes/paths.js";

const HomePage = lazy(() => import("./pages/HomePage.jsx"));

const WorkDetailPage = lazy(pageLoaders["/work/:id"]);
const CaseStudyAsan = lazy(pageLoaders[workDetailPath("asan-insurance")]);
const CaseStudyPriceSignal = lazy(pageLoaders[workDetailPath("price-signal")]);
const CaseStudyBitpinDeposit = lazy(pageLoaders[workDetailPath("bitpin-deposit")]);
const CaseStudyPindoSecurePurchase = lazy(pageLoaders[workDetailPath("pindo-secure-purchase")]);
const ArticleBitpinMotion = lazy(pageLoaders[workDetailPath("bitpin-motion")]);
const CaseStudyWallGoldBnpl = lazy(pageLoaders[workDetailPath("wallgold-bnpl")]);
const GameWander = lazy(pageLoaders[workDetailPath("wander")]);
const GameMote = lazy(pageLoaders[workDetailPath("mote")]);

export default function App() {
  useEffect(() => {
    function onNavigate(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!link || link.target || link.hasAttribute('download')) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin === window.location.origin && url.pathname !== window.location.pathname && /^\/(case-studies|work|games)\//.test(url.pathname)) playUiSound('whisk');
    }
    document.addEventListener('click', onNavigate, true);
    return () => document.removeEventListener('click', onNavigate, true);
  }, []);
  return (
    <LenisProvider>
      <BrowserRouter>
        <ScrollRestoration />
        <PageBackground />
        <Header />
        <div className="page-content">
          <Suspense fallback={<PageSkeleton />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path={workDetailPath("asan-insurance")} element={<CaseStudyAsan />} />
            <Route path="/work/:id" element={<WorkDetailPage />} />
            <Route path="/games/wander" element={<GameWander />} />
            <Route path="/games/mote" element={<GameMote />} />
            <Route path="/games/lana" element={<Navigate to="/games/mote" replace />} />
            <Route
              path="/case-studies/price-signal"
              element={<CaseStudyPriceSignal />}
            />
            <Route
              path="/case-studies/bitpin-deposit"
              element={<CaseStudyBitpinDeposit />}
            />
            <Route
              path="/case-studies/pindo-secure-purchase"
              element={<CaseStudyPindoSecurePurchase />}
            />
            <Route
              path="/case-studies/bitpin-motion"
              element={<Navigate to={workDetailPath("bitpin-motion")} replace />}
            />
            <Route
              path={workDetailPath("bitpin-motion")}
              element={<ArticleBitpinMotion />}
            />
            <Route
              path="/case-studies/wallgold-bnpl"
              element={<CaseStudyWallGoldBnpl />}
            />
          </Routes>
          </Suspense>
        </div>
        <SiteScrollThumb />
        <DesignStyles />
      </BrowserRouter>
    </LenisProvider>
  );
}
