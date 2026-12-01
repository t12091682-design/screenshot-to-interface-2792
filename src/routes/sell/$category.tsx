import { createFileRoute } from "@tanstack/react-router";
import { Valuation } from "@/components/sellmyphone/valuation";
export const Route = createFileRoute("/sell/$category")({
  validateSearch: (search: Record<string, unknown>): { device?: string; brand?: string } => ({
    ...(typeof search["device"] === "string" ? { device: search["device"] } : {}),
    ...(typeof search["brand"] === "string" ? { brand: search["brand"] } : {}),
  }),
  head: ({ params }) => ({
    meta: [
      { title: `Sell Your ${params.category} — SellMyPhone Instant Quote` },
      {
        name: "description",
        content: `Calculate your ${params.category} resale price and schedule free doorstep pickup.`,
      },
      { property: "og:title", content: `Sell Your ${params.category} with SellMyPhone` },
      {
        property: "og:description",
        content:
          "A transparent quote in minutes. Choose your device, describe its condition and book pickup.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SellPage,
});
function SellPage() {
  const { category } = Route.useParams();
  const { device, brand } = Route.useSearch();
  return (
    <Valuation
      key={`${category}-${device ?? ""}-${brand ?? ""}`}
      category={category}
      deviceId={device}
      brandName={brand}
    />
  );
}
