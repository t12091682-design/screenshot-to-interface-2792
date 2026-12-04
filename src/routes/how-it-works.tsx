import { createFileRoute, Link } from "@tanstack/react-router";
import { HowSteps, faqs } from "@/components/sellmyphone/home";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How Selling Works — SellMyPhone" },
      {
        name: "description",
        content:
          "Get a price, schedule free pickup and receive payment after inspection. Learn how to prepare your device.",
      },
      { property: "og:title", content: "Three Simple Steps — SellMyPhone" },
      {
        property: "og:description",
        content: "A transparent device quote, convenient doorstep pickup and on-the-spot payment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HowPage,
});
function HowPage() {
  return (
    <div className="container-smp section-smp how-page">
      <div className="section-kicker">Simple from start to sold</div>
      <h1 className="font-display text-3xl font-bold mb-10">Three steps. Zero hassle.</h1>
      <HowSteps />
      <div className="info-page">
        <h2>Before your pickup</h2>
        <p>
          Back up your photos and files. Sign out of iCloud or Google, disable Find My Device,
          remove your SIM and memory card, and keep your device charged. Our executive checks the
          condition with you before you approve the final price.
        </p>
        <h2>You’re always in control</h2>
        <p>
          If the inspection changes your quote, every adjustment will be explained. You can decline
          the revised offer without a pickup charge. Only hand over your device after you have
          confirmed receipt of payment.
        </p>
        <div className="faq-smp mt-8">
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>
                {f.q}
                <span>+</span>
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        <Button asChild className="mt-7">
          <Link to="/sell/$category" params={{ category: "phone" }}>
            Get my free quote
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  );
}
