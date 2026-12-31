import React, { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Home from "./pages/Home";
import DitherBurst from "./components/effects/DitherBurst";

const Admin = lazy(() => import("./pages/Admin"));

const App = () => {
  return (
    <MotionConfig reducedMotion="user">
      <div>
        <DitherBurst />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/admin"
            element={
              <Suspense
                fallback={
                  <div className="min-h-[100svh] bg-theme-bg text-theme-text flex items-center justify-center p-6 text-sm">
                    Loading admin dashboard...
                  </div>
                }
              >
                <Admin />
              </Suspense>
            }
          />
        </Routes>
      </div>
    </MotionConfig>
  );
};

export default App;
