import { Link } from "@tanstack/react-router";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import cluster from "@/assets/hero-phones.png.asset.json";
import deviceLoop from "@/assets/phones-loop.mp4.asset.json";
import coast from "@/assets/cellz-coastal-scene.webp.asset.json";
import { DeviceSearch } from "./search";
import { useHomeMotion } from "./home-motion";
import { HeroVideo } from "./hero-video";

const ease = [0.25, 0.1, 0.25, 1] as const;

export function HomeHero() {
  const { reduced } = useHomeMotion();
  const sceneRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sceneRef, offset: ["start start", "start -300px"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.4 });
  const phoneScale = useTransform(progress, [0, 1], [0.84, 1.08]);
  const phoneRotate = useTransform(progress, [0, 1], [-7, 0]);
  const landscapeY = useTransform(progress, [0, 1], [0, -45]);
  const wordX = useTransform(progress, [0, 1], [35, -35]);
  const fade = (delay: number) => ({
    initial: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.7, delay: reduced ? 0 : delay, ease },
  });
  return (
    <section ref={sceneRef} className="hero-smp apple-hero cellz-editorial-hero scenic-search-hero" id="home-hero">
      <div className="scenic-search-sticky">
        <div className="scenic-landscape" aria-hidden="true">
          <motion.img src={coast.url} alt="" width={1792} height={1008} fetchPriority="high" style={{ y: reduced ? 0 : landscapeY }} />
        </div>
        <div className="container-smp apple-hero-copy scenic-search-copy">
          <motion.p className="apple-hero-kicker" {...fade(0)}>LESS IN YOUR DRAWER. MORE IN YOUR LIFE.</motion.p>
          <motion.h1 {...fade(0.08)}>Your old phone.<br /><span>A whole new story.</span></motion.h1>
          <motion.p className="apple-hero-sub" {...fade(0.16)}>Find your device. Discover what comes next.</motion.p>
          <motion.div className="apple-hero-search" {...fade(0.24)}><DeviceSearch hero /></motion.div>
          <motion.div className="apple-hero-links" {...fade(0.32)}>
            <Link to="/sell/$category" params={{ category: "phone" }}>Sell my phone <ArrowUpRight size={17} aria-hidden="true" /></Link>
            <Link to="/how-it-works">How it works <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </motion.div>
        </div>
        <div className="scenic-phone-composition">
          <motion.span className="scenic-back-word" aria-hidden="true" style={{ x: reduced ? 0 : wordX }}>SECOND LIFE</motion.span>
          <motion.div className="scenic-phone" data-testid="scroll-device-frame" style={{ scale: reduced ? 1 : phoneScale, rotate: reduced ? 0 : phoneRotate }}>
            <div className="scenic-phone-screen">
              <div className="scenic-phone-island" aria-hidden="true" />
              <div className="scenic-phone-heading"><span>Meet your next chapter.</span><strong>Hello, again.</strong></div>
              <HeroVideo src={deviceLoop.url} poster={cluster.url} reduced={Boolean(reduced)} />
              <div className="scenic-phone-footer"><span>CELLZ / A SECOND LIFE FOR TECH</span><div aria-hidden="true" /></div>
            </div>
          </motion.div>
          <div className="scenic-scroll-note" aria-hidden="true"><ArrowDown size={14} /> SCROLL. SEE THE POSSIBILITIES.</div>
        </div>
      </div>
    </section>
  );
}
