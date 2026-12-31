import React, { useEffect } from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Work from "../components/Work";
import Skills from "../components/Skills";
import About from "../components/About";
import Contact from "../components/Contact";
import AsciiBand from "../components/effects/AsciiBand";
import Footer from "../components/Footer";
import { trackPageView, trackSectionView } from "../lib/tracker";

const SECTION_IDS = ["home", "work", "skills", "about", "contact"];

const Home = () => {
  useEffect(() => {
    trackPageView();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target?.id) {
            trackSectionView(entry.target.id);
          }
        }
      },
      { threshold: 0.35 }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div>
      <Navbar />
      <Hero />
      <Work />
      <Skills />
      <About />
      <Contact />
      <AsciiBand />
      <Footer />
    </div>
  );
};

export default Home;
