import { useState, useCallback } from 'react';
import { LangProvider } from './lib/i18n';
import SmoothScroll from './lib/SmoothScroll';
import Cursor from './components/Cursor';
import Header from './components/Header';
import Hero from './components/Hero';
import Works from './components/Works';
import Studio from './components/Studio';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ScrollArt from './components/ScrollArt';
import ScrollScene from './components/ScrollScene';
import { LiquidFilter } from './components/AnimeArt';
import Artifacts from './components/Artifacts';
import FlowSection from './components/FlowSection';
import SwarmBackground from './components/SwarmBackground';
import ThemePanel from './components/ThemePanel';
import TextureOverlay from './components/TextureOverlay';
import ScrollRain from './components/ScrollRain';
import HLines from './components/HLines';
import Loader from './components/Loader';

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const onDone = useCallback(() => setLoaded(true), []);

  return (
    <LangProvider>
      <SmoothScroll>
      {!loaded && <Loader onDone={onDone} />}
      <LiquidFilter />
      <SwarmBackground />
      <TextureOverlay />
      <HLines />
      <ScrollRain />
      <Cursor />
      <Header />
      <ThemePanel />
      <div className="relative z-10">
        <ScrollArt />
        <main>
          <Hero />
          <Works />
          <ScrollScene />
          <Studio />
          <FlowSection />
          <Artifacts />
          <Contact />
        </main>
        <Footer />
      </div>
      </SmoothScroll>
    </LangProvider>
  );
}
