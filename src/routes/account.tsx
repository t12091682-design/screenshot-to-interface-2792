import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Download, ArrowRight, UserRound, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSellSession, downloadReceipt } from "@/components/sellmyphone/session";
import { money } from "@/data/devices";
export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "My Pickups & Account — SellMyPhone" },
      {
        name: "description",
        content: "View your SellMyPhone pickup bookings and download a pickup confirmation.",
      },
      { property: "og:title", content: "Your SellMyPhone Account" },
      { property: "og:description", content: "Manage your device pickup bookings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Account,
});
function Account() {
  const { signedIn, signIn, bookings } = useSellSession();
  const [mobile, setMobile] = useState("");
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Active pickups");
  return (
    <div className="container-smp section-smp account-page">
      <h1 className="font-display font-bold text-3xl">
        {signedIn ? "Your pickups. All in one place." : "Welcome to SellMyPhone."}
      </h1>
      <p className="text-muted-foreground text-xs mt-3">
        Demo account · bookings remain available during this session only.
      </p>
      {!signedIn ? (
        <form
          className="max-w-sm mt-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (!sent) {
              setSent(true);
              return;
            }
            if (otp === "123456") {
              signIn();
              setError("");
            } else setError("Enter the demo code 123456.");
          }}
        >
          <UserRound size={32} className="text-primary mb-5" />
          <label className="form-label">Mobile number</label>
          <input
            aria-label="Account mobile number"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            inputMode="tel"
            autoComplete="tel-national"
            required
            value={mobile}
            onChange={(e) => {
              setMobile(e.target.value);
              setSent(false);
            }}
          />
          {sent && (
            <>
              <p className="text-xs text-muted-foreground my-4">
                Demo verification code: 123456. No SMS is sent.
              </p>
              <input
                aria-label="Account verification code"
                required
                maxLength={6}
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            </>
          )}
          {error && (
            <p role="alert" className="text-xs text-destructive mt-3">
              {error}
            </p>
          )}
          <Button type="submit" className="mt-5">
            {sent ? "Verify & Sign In" : "Send Demo OTP"}
            <ArrowRight />
          </Button>
        </form>
      ) : (
        <>
          <div className="choices my-7">
            {["Active pickups", "Past orders"].map((t) => (
              <Button
                key={t}
                variant="outline"
                className={tab === t ? "choice-selected" : ""}
                onClick={() => setTab(t)}
              >
                {t}
              </Button>
            ))}
          </div>
          {tab === "Active pickups" && bookings.length ? (
            <div className="space-y-4">
              {bookings.map((b) => (
                <article className="border rounded-lg p-6 max-w-2xl" key={b.id}>
                  <span className="eyebrow">Demo pickup booked</span>
                  <h2 className="font-semibold text-lg mt-4">{b.device}</h2>
                  <p className="text-xs text-muted-foreground mt-2">
                    {b.id} · {b.date} · {b.slot}
                  </p>
                  <p className="text-primary font-bold text-2xl tabular-nums mt-4">
                    {money(b.total)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {b.address}, {b.pincode}
                  </p>
                  <Button variant="outline" className="mt-5" onClick={() => downloadReceipt(b)}>
                    <Download />
                    Download confirmation
                  </Button>
                </article>
              ))}
            </div>
          ) : (
            <div className="py-10">
              <Package size={36} className="text-primary mb-4" />
              <h2 className="font-semibold text-lg">
                {tab === "Past orders" ? "No completed sales yet." : "No pickups booked yet."}
              </h2>
              <p className="text-muted-foreground text-xs mt-2">
                {tab === "Past orders"
                  ? "A sale receipt becomes available after a completed transaction."
                  : "Your old device could be your next payday."}
              </p>
              <Button asChild className="mt-5">
                <Link to="/sell/$category" params={{ category: "phone" }}>
                  Sell my device
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
