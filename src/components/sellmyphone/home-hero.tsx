import { Link } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeviceSearch } from "./search";
import { useHomeMotion } from "./home-motion";
import { PhoneScene } from "./phone-scene";

const ease = [0.25, 0.1, 0.25, 1] as const;

export function HomeHero() {
  const { reduced } = useHomeMotion();
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const parallax = useTransform(scrollYProgress, [0, 1], [0, 45]);
  const fade = (delay: number) => ({
    initial: { opacity: reduced ? 1 : 0, y: reduced ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease },
  });
  return (
    <section ref={section} className="hero-smp luxury-hero" id="home-hero">
      <motion.div className="luxury-hero-scene" style={{ y: reduced ? 0 : parallax }}>
        <PhoneScene reduced={Boolean(reduced)} />
      </motion.div>
      <div className="container-smp luxury-hero-copy">
        <motion.p className="luxury-hero-kicker" {...fade(0)}>
          CellZ · A new life for your tech
        </motion.p>
        <motion.h1 {...fade(0.1)}>
          Your Old Phone.
          <br />
          <span>Your Next Opportunity.</span>
        </motion.h1>
        <motion.p className="luxury-hero-sub" {...fade(0.2)}>
          Sell your smartphone in minutes. Get the best value, free pickup and secure payment.
        </motion.p>
        <motion.div className="luxury-hero-actions" {...fade(0.3)}>
          <Button asChild size="lg"><Link to="/sell/$category" params={{ category: "phone" }}>Sell Your Phone <ArrowRight /></Link></Button>
          <Button asChild variant="outline" size="lg"><Link to="/how-it-works">How It Works</Link></Button>
        </motion.div>
        <motion.div className="luxury-hero-search" {...fade(0.4)}>
          <DeviceSearch />
        </motion.div>
      </div>
    </section>
  );
}
