import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import cluster from "@/assets/hero-phones.png.asset.json";
import deviceLoop from "@/assets/phones-loop.mp4.asset.json";
import { DeviceSearch } from "./search";
import { useHomeMotion } from "./home-motion";
import { HeroVideo } from "./hero-video";

const ease = [0.25, 0.1, 0.25, 1] as const;

export function HomeHero() {
  const { reduced } = useHomeMotion();
  const fade = (delay: number) => ({
    initial: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease },
  });
  return (
    <section className="hero-smp apple-hero device-film-hero" id="home-hero">
      <HeroVideo src={deviceLoop.url} poster={cluster.url} reduced={Boolean(reduced)} />
      <div className="container-smp apple-hero-copy">
        <motion.p className="apple-hero-kicker" {...fade(0)}>
          CellZ
        </motion.p>
        <motion.h1 {...fade(0.1)}>
          Your old phone.
          <br />
          <span className="hero-desktop-line">Worth more than you think.</span>
          <span className="hero-mobile-line">Worth more.</span>
        </motion.h1>
        <motion.p className="apple-hero-sub" {...fade(0.2)}>
          Instant quote. Free doorstep pickup. Paid on the spot.
        </motion.p>
        <motion.div className="apple-hero-search" {...fade(0.3)}>
          <DeviceSearch hero />
        </motion.div>
        <motion.div className="apple-hero-links" {...fade(0.4)}>
          <Link to="/sell/$category" params={{ category: "phone" }}>
            Sell a phone ›
          </Link>
          <Link to="/how-it-works">How it works ›</Link>
        </motion.div>
      </div>
    </section>
  );
}
