import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatPickupEmail, formatPickupNotice, sendPickupToTelegram, type PickupNotice } from "./telegram.server";

const notice: PickupNotice = {
  reference: "CZ-TEST", name: "Test Seller", mobile: "0000000000",
  address: "Test address", pincode: "000000", device: "Test phone",
  total: 1000, date: "2026-12-23", slot: "Morning", payment: "UPI",
  promo: "", issues: [], accessories: [],
};

describe("saved pickup alert forwarding", () => {
  const fetchMock = vi.fn<typeof fetch>();
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "test-token");
    vi.stubEnv("TELEGRAM_CHAT_ID", "test-chat");
    vi.stubEnv("APPS_SCRIPT_URL", "https://script.google.com/test/exec");
    vi.stubEnv("FORWARD_SECRET", "test-secret");
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    fetchMock.mockReset();
  });

  it("sends the same lead to each destination, with the mail subject and no markup in the mail body", async () => {
    await sendPickupToTelegram(notice);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const telegram = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    const google = JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body));
    expect(telegram.text).toBe(formatPickupNotice(notice));
    expect(google).toEqual({ secret: "test-secret", subject: "Cellz new lead", update: { message: {
      subject: "Cellz new lead", text: formatPickupEmail(notice), date: expect.any(Number),
      from: { first_name: "CellZ Website" }, chat: { id: "CellZ Order" },
    } } });
    expect(fetchMock.mock.calls[1]?.[0]).toBe("https://script.google.com/test/exec");
    expect(google.update.message.text).not.toMatch(/<\/?(b|code|a)\b|&amp;|&lt;/);
    expect(google.update.message.text).not.toMatch(/[\u{10000}-\u{10FFFF}]/u);
    expect(google.update.message.text.startsWith("NEW CELLZ PICKUP REQUEST\nReference: CZ-TEST\n\nSELLER\n")).toBe(true);
    expect(google.update.message.text).toContain("Name: Test Seller");
    expect(google.update.message.text).toContain("Mobile: +91 0000000000");
  });

  it("keeps seller-typed symbols readable in the mail body", () => {
    const text = formatPickupEmail({ ...notice, address: "Flat <4> & Co" });
    expect(text).toContain("Address: Flat <4> & Co, 000000");
  });

  it("still forwards to Google when Telegram fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("Telegram unavailable"));
    await expect(sendPickupToTelegram(notice)).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("still forwards to Google when Telegram is not configured", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "");
    await sendPickupToTelegram(notice);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("https://script.google.com/test/exec");
  });

  it("does not reject a saved pickup when Google fails", async () => {
    fetchMock.mockResolvedValueOnce(new Response('{"ok":true}'));
    fetchMock.mockRejectedValueOnce(new Error("Google unavailable"));
    await expect(sendPickupToTelegram(notice)).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalledWith("Google forwarding failed or timed out");
  });

  it("recognizes Google application errors without logging private response contents", async () => {
    fetchMock.mockResolvedValueOnce(new Response('{"ok":true}'));
    fetchMock.mockResolvedValueOnce(new Response('{"success":false,"error":"private response"}'));
    await sendPickupToTelegram(notice);
    expect(console.error).toHaveBeenCalledWith("Google forwarding reported an unsuccessful response");
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("private response");
  });
});