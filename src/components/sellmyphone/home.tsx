import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  Truck,
  BadgeCheck,
  Leaf,
  IndianRupee,
  LockKeyhole,
  Check,
  Smartphone,
} from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useHomeMotion } from "./home-motion";
import { brands, cities, serviceable } from "@/data/devices";
import { HomeHero } from "./home-hero";
import { CategoryShortcuts, PopularDevices, BrandDiscovery, OfferBand } from "./discovery";
import { TrustCounter } from "./trust-counter";
import { Reveal } from "./motion";
export const steps = [
  {
    title: "Get your best price",
    text: "Tell us about your device. Get an instant, transparent quote in 60 seconds.",
  },
  {
    title: "We come to you",
    text: "Pick a time that works for you. Our expert picks up your device, absolutely free.",
  },
  {
    title: "Get paid. Instantly.",
    text: "A quick device check, and the money is yours. UPI, bank transfer or cash.",
  },
];
export const faqs = [
  {
    q: "How is my phone’s value estimated?",
    a: "Your model, storage, age and condition determine the estimated value. The quote shows every adjustment, including any accessories and promotional bonus. Final payment is subject to the doorstep inspection.",
  },
  {
    q: "Is my personal data safe?",
    a: "Back up your files, sign out of your accounts and remove your SIM before pickup. Our executive will guide you through a factory reset. Never share your passwords, UPI PIN or banking OTP.",
  },
  {
    q: "Can I sell a faulty or cracked phone?",
    a: "Yes. Select the actual screen, body and functional issues in the questionnaire. Even devices that do not switch on can receive an estimate.",
  },
  {
    q: "How fast is the payment?",
    a: "Payment is made after the device inspection and your approval of the final price. Choose instant UPI, IMPS bank transfer or cash at pickup.",
  },
  {
    q: "Is doorstep pickup really free?",
    a: "There is no pickup fee in our supported Delhi NCR and Aligarh areas. Availability depends on your pincode and selected time slot.",
  },
];
export function HowSteps() {
  const { reveal, stagger } = useHomeMotion();
  return (
    <motion.div
      className="steps-grid"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={stagger}
    >
      {steps.map((s, i) => (
        <motion.div className="step-item" key={s.title} variants={reveal}>
          <span className="step-number">0{i + 1}</span>
          <div>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
export function PincodeChecker() {
  const [pin, setPin] = useState("");
  const [checked, setChecked] = useState(false);
  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setChecked(true);
        }}
        className="flex gap-2 max-w-md"
      >
        <input
          aria-label="Check pickup pincode"
          placeholder="Enter your 6-digit pincode"
          pattern="[0-9]{6}"
          required
          value={pin}
          onChange={(e) => {
            setPin(e.target.value);
            setChecked(false);
          }}
          maxLength={6}
          inputMode="numeric"
          autoComplete="postal-code"
        />
        <Button type="submit" size="lg">
          Check <ArrowRight />
        </Button>
      </form>
      {checked && (
        <p
          className={
            serviceable(pin) ? "text-primary mt-3 text-xs" : "text-destructive mt-3 text-xs"
          }
        >
          {serviceable(pin)
            ? "Great news! Free doorstep pickup is available in your area."
            : "We’re not in this area yet. Call us to check alternatives."}
        </p>
      )}
    </div>
  );
}
export function Home() {
  return (
    <>
      <HomeHero />
      <CategoryShortcuts />
      <BrandDiscovery />
      <PopularDevices />
      <OfferBand />
      <section className="soft-band section-smp">
        <div className="container-smp">
          <div className="section-head">
            <div>
              <div className="section-kicker">Simple from start to sold</div>
              <h2>Three steps. Zero hassle.</h2>
            </div>
            <Button variant="link" asChild className="hidden sm:flex">
              <Link to="/how-it-works">
                How it works <ArrowRight />
              </Link>
            </Button>
          </div>
          <HowSteps />
        </div>
      </section>
      <section className="container-smp stats-grid">
        {[
          ["50,000+", "Devices given a second life*"],
          ["4.8 / 5", "Happy seller rating*"],
          ["2 hours", "Average pickup time"],
          ["100%", "Commitment to data security"],
        ].map(([n, t]) => (
          <div key={n}>
            <TrustCounter value={n === "50,000+" ? 50000 : n === "4.8 / 5" ? 4.8 : n === "2 hours" ? 2 : 100} suffix={n === "50,000+" ? "+" : n === "4.8 / 5" ? " / 5" : n === "2 hours" ? " hours" : "%"} decimals={n === "4.8 / 5" ? 1 : 0} />
            <p>{t}</p>
          </div>
        ))}
      </section>
      <section className="section-smp container-smp">
        <div className="section-head">
          <div>
            <div className="section-kicker">A better way to sell</div>
            <h2>Why sell with CellZ?</h2>
            <p>Everything you need. Nothing you don’t.</p>
          </div>
        </div>
        <div className="benefit-grid">
          {[
            [
              IndianRupee,
              "A price that does your phone justice",
              "Competitive market-based quotes, with every adjustment explained.",
            ],
            [
              Truck,
              "Your doorstep. Our responsibility.",
              "Free pickup with convenient two-hour windows. No travel, no queues.",
            ],
            [
              Zap,
              "Sold today. Paid today.",
              "Instant payment after inspection. No waiting days for your money.",
            ],
            [
              LockKeyhole,
              "Your memories stay yours.",
              "Safe account removal and device reset before your phone moves on.",
            ],
            [
              BadgeCheck,
              "No bargaining. No surprises.",
              "You tell us the condition. We give you a transparent price.",
            ],
            [
              Leaf,
              "Small device. Bigger difference.",
              "Give your old tech a second life and keep it out of landfill.",
            ],
          ].map(
            ([Icon, title, text]) =>
              Icon &&
              typeof Icon !== "string" && (
                <Reveal className="benefit-item" key={String(title)}>
                  <Icon />
                  <h3>{String(title)}</h3>
                  <p>{String(text)}</p>
                </Reveal>
              ),
          )}
        </div>
      </section>
      <section className="soft-band section-smp">
        <div className="container-smp">
          <div className="section-head">
            <div>
              <h2>All your favourite brands. Welcome.</h2>
              <p>From everyday essentials to the latest flagships.</p>
            </div>
          </div>
          <div className="brand-grid">
            {brands.map((brand) => (
              <Link
                to="/sell/$category"
                params={{ category: "phone" }}
                search={{ brand }}
                key={brand}
              >
                {brand === "Apple" ? "● Apple" : brand}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section-smp container-smp">
        <div className="section-head">
          <div>
            <div className="section-kicker">Right around the corner</div>
            <h2>Free pickup across Delhi NCR.</h2>
            <p>Now picking up across Delhi NCR and Aligarh.</p>
          </div>
          <MapPinIcon />
        </div>
        <div className="choices mb-6">
          {cities.map((city) => (
            <Button
              variant="outline"
              key={city}
              onClick={() =>
                document
                  .getElementById("service-check")
                  ?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
            >
              {city}
              <Check size={12} />
            </Button>
          ))}
        </div>
        <div id="service-check">
          <PincodeChecker />
        </div>
      </section>
      <section className="soft-band section-smp">
        <div className="container-smp">
          <div className="section-head">
            <div>
              <div className="section-kicker">From phones to happy stories</div>
              <h2>What our sellers say</h2>
            </div>
            <span className="text-xs text-muted-foreground">Illustrative seller stories</span>
          </div>
          <div className="reviews-grid">
            {[
              {
                name: "Rahul Sharma",
                city: "Noida",
                device: "iPhone 14 Pro",
                text: "The whole process was surprisingly easy. The executive arrived on time, checked my phone and the UPI payment came through before he left.",
              },
              {
                name: "Priya Mehta",
                city: "Gurugram",
                device: "Samsung Galaxy S23",
                text: "No negotiating with random buyers. I knew the price upfront, and they helped me reset my phone safely. Would definitely use it again.",
              },
              {
                name: "Amit Verma",
                city: "Delhi",
                device: "MacBook Air M1",
                text: "My old laptop was just sitting in a drawer. Booked a pickup in minutes and turned it into money the same afternoon.",
              },
            ].map((r) => (
              <Reveal className="review" key={r.name}>
                <span className="stars">★★★★★</span>
                <blockquote>“{r.text}”</blockquote>
                <div className="review-person">
                  <span className="avatar-smp">
                    {r.name
                      .split(" ")
                      .map((s) => s[0])
                      .join("")}
                  </span>
                  <div>
                    <strong className="text-xs">{r.name}</strong>
                    <br />
                    <small className="muted">{r.city}</small>
                  </div>
                  <BadgeCheck size={16} className="text-primary ml-auto" />
                </div>
                <div className="review-device">
                  Sold {r.device} · Paid via UPI
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="section-smp container-smp">
        <div className="section-head">
          <div>
            <h2>Frequently asked questions</h2>
            <p>Everything you might want to know before you sell.</p>
          </div>
        </div>
        <div className="faq-smp">
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>
                {f.q}
                <span className="text-primary">+</span>
              </summary>
              <p className="mt-3">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="text-muted-foreground text-[10px] mt-7">
          *Brand metrics supplied in the project brief; independent verification pending. Seller
          stories are illustrative.
        </p>
      </section>
      <Reveal>
        <section className="final-sell-band">
          <div className="container-smp final-sell-inner">
            <div><p className="section-kicker">Make room for what’s next</p><h2>A fresh start for your old phone.</h2><p>Free pickup. Transparent value. Payment after inspection.</p></div>
            <Button asChild size="lg"><Link to="/sell/$category" params={{ category: "phone" }}>Sell Your Phone <ArrowRight /></Link></Button>
          </div>
        </section>
      </Reveal>
    </>
  );
}
function MapPinIcon() {
  return <Smartphone className="text-primary hidden sm:block" size={32} />;
}
