import { useEffect } from "react";
import { ScrollTrigger } from "./motion";
import Navigation from "./components/Navigation";
import Hero from "./components/Hero";
import Story from "./components/Story";
import HowItWorks from "./components/HowItWorks";
import Contact from "./components/Contact";
import WaterCursor from "./components/WaterCursor";

export default function App() {
  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => {
      if (alive) ScrollTrigger.refresh();
    });
    return () => {
      alive = false;
    };
  }, []);
  return (
    <div className="site motion-on">
      <a className="skip-link" href="#jornada">
        Pular para o conteúdo
      </a>
      <Navigation motion />
      <main>
        <Hero motion />
        <Story motion reduced={false} />
        <HowItWorks motion />
        <Contact motion />
      </main>
      <WaterCursor enabled />
    </div>
  );
}
