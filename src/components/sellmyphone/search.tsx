import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { devices, money } from "@/data/devices";
import { motion, useReducedMotion } from "framer-motion";
export function DeviceSearch({ hero = false }: { hero?: boolean }) {
  const reduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const terms = query.toLowerCase().replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const matches = terms.length
    ? devices.filter((d) => {
        const text = `${d.brand} ${d.name}`.toLowerCase().replace(/\s+/g, " ");
        const compact = text.replace(/\s/g, "");
        return terms.every((t) => text.includes(t) || compact.includes(t));
      })
    : [];
  const results = matches.slice(0, 40);
  return (
    <div className={`search-wrap ${hero ? "hero-search" : ""}`}>
      <div className="search-field">
        <Search size={18} />
        <input
          aria-label={hero ? "Search your device" : "Global device search"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            hero
              ? "Search your phone, laptop, tablet..."
              : "Search iPhone 15, Galaxy S24, MacBook Air..."
          }
        />
        {hero && (
          <motion.div className="quote-cta-motion" whileHover={{ y: reduced ? 0 : -1 }} whileTap={{ scale: reduced ? 1 : 0.97 }} transition={{ duration: 0.3 }}>
          <Button asChild size="lg">
            <Link to="/sell/$category" params={{ category: "phone" }} aria-label="Get a quote">
              <span className="search-cta-label">Get a quote</span> <ArrowRight />
            </Link>
          </Button>
          </motion.div>
        )}
      </div>
      {query.trim() && (
        <div className="search-results">
          {results.length ? (
            results.map((d) => (
              <Link
                key={d.id}
                to="/sell/$category"
                params={{ category: d.category }}
                search={{ device: d.id }}
                onClick={() => setQuery("")}
              >
                <span>{d.name}</span>
                <span className="text-primary tabular-nums">Up to {money(d.price)}</span>
              </Link>
            ))
          ) : (
            <p className="p-3 text-muted-foreground">No devices found. Try a brand or model.</p>
          )}
          {matches.length > results.length && (
            <p className="search-results-more">Showing 40 of {matches.length} — type more to narrow down</p>
          )}
        </div>
      )}
    </div>
  );
}
