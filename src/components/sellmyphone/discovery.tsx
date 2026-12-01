import { Link } from "@tanstack/react-router";
import { ArrowRight, Truck, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { devices, categories, money } from "@/data/devices";
import { DeviceImage } from "./device-image";
import { BrandMark } from "./brand-mark";
import phonePicture from "@/assets/phone.png.asset.json";
import laptopPicture from "@/assets/laptop.png.asset.json";
import tabletPicture from "@/assets/tablet.png.asset.json";
import watchPicture from "@/assets/watch.png.asset.json";
const categoryPictures = {
  phone: phonePicture,
  laptop: laptopPicture,
  tablet: tabletPicture,
  watch: watchPicture,
};
export function CategoryShortcuts() {
  return (
    <section className="container-smp category-shortcuts">
      <div className="category-shortcut-heading">
        <h2>Sell your old device</h2>
        <p>Pick a category. Get your price.</p>
      </div>
      <div className="shortcut-grid">
        {categories.map((c) => {
          return (
            <Link
              key={c.id}
              to="/sell/$category"
              params={{ category: c.id }}
              className="shortcut-item"
            >
              <span className="shortcut-icon">
                <img src={categoryPictures[c.id].url} alt="" loading="lazy" />
              </span>
              <span>{c.label}</span>
              <ArrowRight size={14} />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
export function PopularDevices() {
  const picks = ["iphone15pro", "iphone14", "s24ultra", "oneplus12", "pixel8", "iphone13"]
    .map((id) => devices.find((d) => d.id === id))
    .filter((d) => d !== undefined);
  return (
    <section className="section-smp container-smp popular-section">
      <div className="section-head">
        <div>
          <h2>Top selling phones</h2>
          <p>Your model. Your price. No guesswork.</p>
        </div>
        <Button variant="link" asChild>
          <Link to="/sell/$category" params={{ category: "phone" }}>
            View all
            <ArrowRight />
          </Link>
        </Button>
      </div>
      <div className="popular-device-grid">
        {picks.map((d) => (
          <Link
            key={d.id}
            to="/sell/$category"
            params={{ category: d.category }}
            search={{ device: d.id }}
            className="popular-device"
          >
            <DeviceImage device={d} />
            <span className="device-brand-name">{d.brand}</span>
            <h3>{d.name}</h3>
            <span className="device-value-label">Get up to</span>
            <strong className="tabular-nums">{money(d.price)}</strong>
            <span className="device-sell-link">
              Sell now
              <ArrowRight size={13} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
export function BrandDiscovery() {
  return (
    <section className="section-smp container-smp">
      <div className="section-head">
        <div>
          <h2>Sell by brand</h2>
          <p>Find your phone in a few clicks.</p>
        </div>
        <Button variant="link" asChild>
          <Link to="/sell/$category" params={{ category: "phone" }}>
            All brands
            <ArrowRight />
          </Link>
        </Button>
      </div>
      <div className="brand-discovery-grid">
        {["Apple", "Samsung", "OnePlus", "Google", "Vivo", "Xiaomi", "Oppo", "Nothing"].map((b) => (
          <Link
            key={b}
            to="/sell/$category"
            params={{ category: "phone" }}
            search={{ brand: b }}
            className="brand-discovery-item"
          >
            <BrandMark brand={b} />
            <span>{b}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
export function OfferBand() {
  return (
    <section className="offer-band">
      <div className="container-smp offer-inner">
        <div>
          <span className="section-kicker">A little extra for your upgrade</span>
          <h2>Your old phone. An extra ₹500.</h2>
          <p>
            Apply <strong>BONUS500</strong> to your device quote.
          </p>
        </div>
        <Button asChild>
          <Link to="/sell/$category" params={{ category: "phone" }}>
            Check my price
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
export function ServicePromises() {
  return (
    <div className="container-smp service-promises">
      {[
        [Truck, "Free doorstep pickup", "At home or at work"],
        [Zap, "Instant payment", "UPI, bank transfer or cash"],
        [ShieldCheck, "Safe data removal", "Your privacy comes first"],
      ].map(
        ([Icon, title, text]) =>
          Icon &&
          typeof Icon !== "string" && (
            <div key={String(title)}>
              <Icon />
              <span>
                <strong>{String(title)}</strong>
                <small>{String(text)}</small>
              </span>
            </div>
          ),
      )}
    </div>
  );
}
