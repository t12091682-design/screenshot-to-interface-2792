import { Link } from "@tanstack/react-router";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import cluster from "@/assets/hero-phones.png.asset.json";
import deviceLoop from "@/assets/phones-loop.mp4.asset.json";
import { DeviceSearch } from "./search";
import { useHomeMotion } from "./home-motion";
import { HeroVideo } from "./hero-video";

const ease = [0.25, 0.1, 0.25, 1] as const;

export function HomeHero() {
  const { reduced } = useHomeMotion();
  const sceneRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end 0.6"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const frameScale = useTransform(progress, [0, 0.75, 1], [0.78, 1, 1]);
  const deviceScale = useTransform(progress, [0, 0.8, 1], [0.86, 1.12, 1.12]);
  const wordY = useTransform(progress, [0, 1], [20, -28]);
  const fade = (delay: number) => ({
    initial: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.7, delay: reduced ? 0 : delay, ease },
  });
  return (
    <section className="hero-smp apple-hero cellz-editorial-hero" id="home-hero">
      <div className="container-smp apple-hero-copy">
        <motion.p className="apple-hero-kicker" {...fade(0)}>
          OLD TECH. NEW POSSIBILITIES.
        </motion.p>
        <motion.h1 {...fade(0.1)}>
          Not the end.
          <br />
          <span>A new beginning.</span>
        </motion.h1>
        <motion.p className="apple-hero-sub" {...fade(0.2)}>
          Give your device its next chapter.
          <br />
          Get your quote. We’ll take it from there.
        </motion.p>
        <motion.div className="apple-hero-search" {...fade(0.3)}>
          <DeviceSearch hero />
        </motion.div>
        <motion.div className="apple-hero-links" {...fade(0.4)}>
          <Link to="/sell/$category" params={{ category: "phone" }}>
            Sell my phone <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link to="/how-it-works">
            Explore the process <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
      <div ref={sceneRef} className="device-scroll-scene">
        <div className="device-scroll-sticky">
          <motion.div
            className="editorial-device-stage"
            data-testid="scroll-device-frame"
            style={{ scale: reduced ? 1 : frameScale }}
          >
            <motion.span
              className="device-stage-word"
              aria-hidden="true"
              style={{ y: reduced ? 0 : wordY }}
            >
              SECOND LIFE
            </motion.span>
            <HeroVideo
              src={deviceLoop.url}
              poster={cluster.url}
              reduced={Boolean(reduced)}
              mediaStyle={{ scale: reduced ? 1 : deviceScale }}
            />
            <div className="device-stage-caption">
              <span>Designed to move on.</span>
              <span>With CellZ.</span>
            </div>
          </motion.div>
          <div className="device-scroll-instruction" aria-hidden="true">
            SCROLL TO SEE THE BIGGER PICTURE <ArrowDown size={12} />
          </div>
        </div>
      </div>
      <div className="editorial-scroll-cue">
        <ArrowDown size={14} aria-hidden="true" /> A simpler way to sell
      </div>
    </section>
  );
}
