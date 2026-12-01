import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Phone,
  MapPin,
  Smartphone,
  UserRound,
  Menu,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { categories, cities } from "@/data/devices";
import { DeviceSearch } from "./search";
export function Wordmark() {
  return (
    <Link to="/" className="wordmark">
      <Smartphone className="logo-icon" strokeWidth={2.2} />
      <div>
        SellMy<span>Phone</span>
        <span className="text-xs">.</span>
      </div>
    </Link>
  );
}
export function Header() {
  const [menu, setMenu] = useState(false);
  return (
    <>
      <div className="top-strip">
        A better home for your old device. A better price for you.{" "}
        <span className="ml-3 inline-flex items-center gap-1">
          Get your free quote <ArrowUpRight size={11} />
        </span>
      </div>
      <header className="main-header">
        <div className="container-smp header-main">
          <Wordmark />
          <div className="header-search">
            <DeviceSearch />
          </div>
          <div className="header-city flex items-center gap-1">
            <MapPin size={15} className="text-primary" />
            <select aria-label="Select city" defaultValue="Delhi">
              <option>Delhi</option>
              {cities.slice(1).map((c) => (
                <option key={c}>{c}</option>
              ))}
              <option>Check Pincode</option>
            </select>
          </div>
          <Button variant="outline" asChild className="header-call">
            <a href="tel:+917011915651">
              <Phone />
              Quick Call
            </a>
          </Button>
          <Button asChild variant="ghost" size="icon" aria-label="My account">
            <Link to="/account">
              <UserRound />
            </Link>
          </Button>
          <div className="mobile-nav">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open navigation"
              onClick={() => setMenu(!menu)}
            >
              <Menu />
            </Button>
          </div>
        </div>
        <div className="container-smp nav-row">
          <nav className="nav-links">
            {categories.map((c) => (
              <Link key={c.id} to="/sell/$category" params={{ category: c.id }}>
                {c.label}
              </Link>
            ))}
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/info/$page" params={{ page: "about-us" }}>
              About Us
            </Link>
          </nav>
          <span className="flex items-center gap-2 text-muted-foreground">
            <ShieldCheck size={14} className="text-primary" />
            Your device. Your data. Always safe.
          </span>
        </div>
        {menu && (
          <nav className="container-smp grid grid-cols-2 gap-4 pb-5">
            {categories.map((c) => (
              <Link
                key={c.id}
                to="/sell/$category"
                params={{ category: c.id }}
                onClick={() => setMenu(false)}
              >
                {c.label}
              </Link>
            ))}
            <Link to="/how-it-works" onClick={() => setMenu(false)}>
              How It Works
            </Link>
            <Link to="/account" onClick={() => setMenu(false)}>
              My Account
            </Link>
            <a href="tel:+917011915651">Quick Call</a>
          </nav>
        )}
      </header>
    </>
  );
}
const legal = [
  ["about-us", "About Us"],
  ["our-story", "Our Story"],
  ["contact-us", "Contact Us"],
  ["cancellation", "Refund & Cancellation"],
  ["privacy", "Privacy Policy"],
  ["terms", "Terms & Conditions"],
  ["cookies", "Cookies Policy"],
];
export function Footer() {
  return (
    <footer className="footer-smp">
      <div className="container-smp">
        <div className="footer-grid">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-64">
              Good for your pocket.
              <br />
              Better for the planet.
            </p>
            <p>Giving your old tech a new beginning, one device at a time.</p>
            <span className="eyebrow">
              <ShieldCheck size={12} />
              Safe. Simple. SellMyPhone.
            </span>
          </div>
          <div>
            <h4>Sell your device</h4>
            {categories.map((c) => (
              <Link key={c.id} to="/sell/$category" params={{ category: c.id }}>
                {c.label}
              </Link>
            ))}
          </div>
          <div>
            <h4>Get to know us</h4>
            {legal.map(
              ([page, label]) =>
                page && (
                  <Link key={page} to="/info/$page" params={{ page }}>
                    {label}
                  </Link>
                ),
            )}
          </div>
          <div>
            <h4>We’re here to help</h4>
            <a href="tel:+917011915651">+91 70119 15651</a>
            <Link to="/info/$page" params={{ page: "contact-us" }}>
              Contact our support team <ArrowUpRight size={12} className="inline" />
            </Link>
            <p>Serving Delhi NCR & Aligarh</p>
            <p>Office address: to be confirmed</p>
            <p>Monday – Sunday, 10 AM – 6 PM</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SellMyPhone. All rights reserved.</span>
          <span className="flex items-center gap-2">
            <ShieldCheck size={13} />
            Built on trust. Powered by a greener tomorrow.
          </span>
        </div>
      </div>
    </footer>
  );
}
