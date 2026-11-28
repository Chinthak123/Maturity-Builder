import { useEffect, useRef, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import AuthHome from "./pages/AuthHome";
import Home from "./pages/Home";
import Rewrite from "./pages/Rewrite";
import Cool from "./pages/Cool";
import Support from "./pages/Support";
import Decide from "./pages/Decide";
import Recover from "./pages/Recover";
import Today from "./pages/Today";
import Journal from "./pages/Journal";
import Help from "./pages/Help";
import HamsterLoader from "./components/HamsterLoader";
import { hasEnteredApp, subscribeAuth } from "./auth";

function AppShellRoutes() {
  const location = useLocation();
  const [entered, setEntered] = useState(() => hasEnteredApp());
  const [booting, setBooting] = useState(true);
  const [switching, setSwitching] = useState(false);
  const prevPathRef = useRef(location.pathname);

  useEffect(() => {
    return subscribeAuth(() => setEntered(hasEnteredApp()));
  }, []);

  // Startup hamster wheel loader
  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 700);
    return () => clearTimeout(timer);
  }, []);

  // Tab / route switching hamster wheel loader
  useEffect(() => {
    if (prevPathRef.current === location.pathname) return;
    prevPathRef.current = location.pathname;
    setSwitching(true);
    const timer = setTimeout(() => setSwitching(false), 380);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  const showOverlay = booting || switching;

  return (
    <>
      <AnimatePresence>
        {showOverlay && (
          <motion.div
            key="hamster-transition"
            initial={{ opacity: booting ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 grid place-items-center bg-paper/95 backdrop-blur-sm"
          >
            <HamsterLoader label="Maturity Builder" />
          </motion.div>
        )}
      </AnimatePresence>

      <Routes>
        <Route path="/" element={entered ? <Home /> : <AuthHome />} />
        <Route path="/auth" element={<AuthHome />} />
        <Route path="/rewrite" element={<Rewrite />} />
        <Route path="/cool" element={<Cool />} />
        <Route path="/support" element={<Support />} />
        <Route path="/decide" element={<Decide />} />
        <Route path="/recover" element={<Recover />} />
        <Route path="/today" element={<Today />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/help" element={<Help />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShellRoutes />
    </BrowserRouter>
  );
}
