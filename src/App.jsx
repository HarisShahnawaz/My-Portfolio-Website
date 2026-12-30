import React from "react";
import { Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Home from "./pages/Home";

const App = () => {
  return (
    <MotionConfig reducedMotion="user">
      <div>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </div>
    </MotionConfig>
  );
};

export default App;