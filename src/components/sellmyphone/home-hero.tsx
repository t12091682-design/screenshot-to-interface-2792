import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "framer-motion";
import cluster from "@/assets/hero-phones.png.asset.json";
import { DeviceSearch } from "./search";
import { useHomeMotion } from "./home-motion";

const ease = [0.25, 0.1, 0.25, 1] as const;

export function HomeHero() {
  const { reduced } = useHomeMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [1, 1.08]);
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, -60]);
  const fade = (delay: number) => ({
    initial: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease },
  });
  return (
    <section className="hero-smp apple-hero" id="home-hero" ref={ref}>
      <div className="container-smp apple-hero-copy">
        <motion.p className="apple-hero-kicker" {...fade(0)}>SellMyPhone</motion.p>
        <motion.h1 {...fade(0.1)}>Your old phone.<br />Worth more than you think.</motion.h1>
        <motion.p className="apple-hero-sub" {...fade(0.2)}>Instant quote. Free doorstep pickup. Paid on the spot.</motion.p>
        <motion.div className="apple-hero-search" {...fade(0.3)}><DeviceSearch hero /></motion.div>
        <motion.div className="apple-hero-links" {...fade(0.4)}>
          <Link to="/sell/$category" params={{ category: "phone" }}>Sell a phone ›</Link>
          <Link to="/how-it-works">How it works ›</Link>
        </motion.div>
      </div>
      <motion.div className="apple-hero-media" style={{ scale, y }} initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 40 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 0.35, ease }}>
        <img src={cluster.url} alt="Three flagship smartphones in titanium, blue and black" />
      </motion.div>
    </section>
  );
}
