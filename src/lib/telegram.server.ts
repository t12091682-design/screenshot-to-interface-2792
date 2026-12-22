// Sends the same saved pickup alert to Telegram and the owner's Google script independently.
const esc = (v: unknown) =>
  String(v ?? "—").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export interface PickupNotice {
  reference: string;
  name: string;
  mobile: string;
  address: string;
  pincode: string;
  device: string;
  total: number;
  date: string;
  slot: string;
  payment: string;
  promo: string;
  issues: string[];
  accessories: string[];
  assessment?: Record<string, unknown> | null;
}

export function formatPickupNotice(n: PickupNotice) {
  const a = n.assessment;
  const yn = (v: unknown) => (v ? "Yes" : "No");
  const lines = [
    "📦 <b>New CellZ pickup request</b>",
    `<code>${esc(n.reference)}</code>`,
    "",
    "👤 <b>Seller</b>",
    `Name: ${esc(n.name)}`,
    `Mobile: <a href="tel:+91${esc(n.mobile)}">+91 ${esc(n.mobile)}</a>`,
    `Address: ${esc(n.address)}, ${esc(n.pincode)}`,
    "",
    "📱 <b>Device</b>",
    `${esc(n.device)}`,
    `Estimated price: <b>₹${n.total.toLocaleString("en-IN")}</b>${n.promo ? ` (promo ${esc(n.promo)})` : ""}`,
    "",
    "🗓 <b>Pickup</b>",
    `${esc(n.date)} · ${esc(n.slot)}`,
    `Payment: ${esc(n.payment)}`,
  ];
  if (a) {
    const list = (v: unknown) => (Array.isArray(v) && v.length ? v.map(esc).join(", ") : "None");
    lines.push(
      "",
      "🔍 <b>Condition answers</b>",
      `Switches on: ${yn(a["on"])} · Calls: ${yn(a["calls"])} · Touch: ${yn(a["touch"])} · Unlocked: ${yn(a["unlocked"])}`,
      `Original screen: ${yn(a["originalScreen"])}`,
      `Screen/body defects: ${list(a["physicalDefects"])}`,
      `Screen: ${esc(a["screen"])} · Body: ${esc(a["body"])} · Camera: ${esc(a["camera"])}`,
      `Faults: ${list(a["faults"])}`,
      `Accessories: ${list(a["accessories"])}`,
      `Bill: ${yn(a["bill"])} · Age bucket: ${esc(a["age"])} · Warranty: ${esc(a["warranty"])}`,
    );
  } else {
    lines.push(
      "",
      "🔍 <b>Condition</b>",
      `Issues: ${n.issues.length ? n.issues.map(esc).join(", ") : "None"}`,
      `Accessories: ${n.accessories.length ? n.accessories.map(esc).join(", ") : "None"}`,
    );
  }
  return lines.join("\n");
}

export const PICKUP_EMAIL_SUBJECT = "Cellz new lead";

// Mail shows Telegram's markup as raw tags, so the same lines are sent as readable plain text.
export function formatPickupEmail(n: PickupNotice) {
  return formatPickupNotice(n)
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .split("\n")
    .map((line, i) => {
      // Mail clients in the owner's script garble emoji, so section icons become plain headings.
      const heading = /^[\u{10000}-\u{10FFFF}]\uFE0F?\s*/u.test(line);
      const clean = line.replace(/[\u{10000}-\u{10FFFF}]\uFE0F?\s*/gu, "");
      if (heading) return i === 0 ? clean.toUpperCase() : `${clean.toUpperCase()}\n${"-".repeat(clean.length)}`;
      if (i === 1) return `Reference: ${clean}`;
      return clean.replace(/ · /g, "\n");
    })
    .join("\n");
}

export async function sendPickupToTelegram(n: PickupNotice) {
  await Promise.all([
    sendTelegramAlert(formatPickupNotice(n)),
    sendPickupToAppsScript(formatPickupEmail(n)),
  ]);
}

async function sendTelegramAlert(messageText: string) {
  const token = process.env["TELEGRAM_BOT_TOKEN"];
  const chatId = process.env["TELEGRAM_CHAT_ID"];
  if (!token || !chatId) {
    console.error("Telegram forwarding skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID missing");
    return;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: messageText,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error(`Telegram send failed [${res.status}]`);
  } catch {
    console.error("Telegram send failed or timed out");
  }
}

export async function sendPickupToAppsScript(messageText: string) {
  const url = process.env["APPS_SCRIPT_URL"];
  const secret = process.env["FORWARD_SECRET"];
  if (!url || !secret) {
    console.error("Google forwarding skipped: APPS_SCRIPT_URL or FORWARD_SECRET missing");
    return;
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret,
        subject: PICKUP_EMAIL_SUBJECT,
        update: {
          message: {
            subject: PICKUP_EMAIL_SUBJECT,
            text: messageText,
            date: Math.floor(Date.now() / 1000),
            from: { first_name: "CellZ Website" },
            chat: { id: "CellZ Order" },
          },
        },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error(`Google forwarding failed [${res.status}]`);
      return;
    }
    // Apps Script can report an application failure in an HTTP 200 response.
    const body: unknown = await res.json().catch(() => null);
    if (body && typeof body === "object" &&
      (("ok" in body && body.ok === false) || ("success" in body && body.success === false) || ("error" in body && body.error))) {
      console.error("Google forwarding reported an unsuccessful response");
    }
  } catch {
    console.error("Google forwarding failed or timed out");
  }
}
