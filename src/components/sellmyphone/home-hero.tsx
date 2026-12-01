import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BadgeCheck, Check, Wallet, Zap } from "lucide-react";
import { devices, money } from "@/data/devices";
import cluster from "@/assets/products-mobile.png.asset.json";
import { DeviceSearch } from "./search";
import { useHomeMotion } from "./home-motion";

export function HomeHero() {
  const { reduced, reveal, stagger } = useHomeMotion();
  const quoteDevice = devices.find((device) => device.id === "iphone15pro");
  return (
    <section className="hero-smp premium-hero" id="home-hero">
      <div className="hero-dot-grid" aria-hidden="true" />
      <div className="hero-showcase">
        <motion.img
          src={cluster.url}
          alt="Titanium iPhone, Samsung Galaxy, silver laptop and smartwatch"
          className="hero-cluster"
          initial={{ opacity: reduced ? 1 : 0 }}
          animate={{ opacity: 1, y: reduced ? 0 : [0, -7, 0] }}
          transition={{ opacity: { duration: 0.5, delay: 0.25 }, y: { duration: 6, repeat: Infinity, ease: "easeInOut" } }}
        />
        {quoteDevice && (
          <motion.div className="floating-quote-card" initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 20 }} animate={{ opacity: 1, y: reduced ? 0 : [0, -5, 0] }} transition={{ opacity: { delay: 0.65, duration: 0.4 }, y: { delay: 0.65, duration: 5.5, repeat: Infinity, ease: "easeInOut" } }}>
            <span className="floating-card-icon"><BadgeCheck /></span>
            <div><small>Illustrative quote</small><strong>{quoteDevice.name}</strong><span className="floating-card-value"><span className="verified-dot" /> Up to {money(quoteDevice.price)}</span></div>
          </motion.div>
        )}
        <motion.div className="floating-payment-card" initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 20 }} animate={{ opacity: 1, y: reduced ? 0 : [0, 5, 0] }} transition={{ opacity: { delay: 0.85, duration: 0.4 }, y: { delay: 0.85, duration: 6.5, repeat: Infinity, ease: "easeInOut" } }}>
          <span className="floating-card-icon payment-icon"><Wallet /><Check className="payment-check" /></span>
          <div><strong>UPI credited</strong><small>Sample payment · 2 mins ago</small></div>
        </motion.div>
      </div>
      <div className="container-smp hero-content">
        <motion.div className="hero-copy" initial="hidden" animate="visible" variants={stagger}>
          <motion.span className="eyebrow" variants={reveal}><Zap size={12} />SELL SMART. UPGRADE BETTER.</motion.span>
          <motion.h1 variants={reveal}>Sell your old phone.<br /><span>Get the value it deserves.</span></motion.h1>
          <motion.p className="hero-subtitle" variants={reveal}>An instant quote. A free doorstep pickup. Money in your account. Selling your old tech should be this simple.</motion.p>
          <motion.div variants={reveal} className="hero-search-entrance"><DeviceSearch hero /></motion.div>
          <motion.div className="trending" variants={stagger}>
            <motion.span className="muted" variants={reveal}>Popular:</motion.span>
            {[
              { id: "iphone15pro", label: "iPhone 15 Pro", category: "phone" },
              { id: "s24ultra", label: "S24 Ultra", category: "phone" },
              { id: "oneplus12", label: "OnePlus 12", category: "phone" },
              { id: "macbookm2", label: "MacBook Air M2", category: "laptop" },
            ].map(({ id, label, category }) => (
              <motion.span key={id} variants={reveal} whileHover={{ y: reduced ? 0 : -3 }} whileTap={{ scale: reduced ? 1 : 0.98 }}>
                <Link to="/sell/$category" params={{ category }} search={{ device: id }}>{label}</Link>
              </motion.span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}