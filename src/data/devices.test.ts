import { describe, expect, it } from "vitest";
import { sourcedDevices } from "./sourced-devices";
import { devices, initialCondition, quote, serviceable, timeSlots } from "./devices";
describe("Device pricing", () => {
  const selected = devices.find((d) => d.id === "iphone14pro");
  // Fixed-value fixture keeps condition/promo rules independent of reference refreshes.
  const device = selected ? { ...selected, price: 42500, storagePriceOffsets: { "128 GB": 0 } } : undefined;
  it("uses the explicit ₹42,500 fixture base", () => {
    if (!device) throw new Error("Missing device");
    expect(quote(device, "128 GB", initialCondition).total).toBe(42500);
  });
  it("adds exactly 500 for BONUS500", () => {
    if (!device) throw new Error("Missing device");
    expect(quote(device, "128 GB", initialCondition, "BONUS500").total).toBe(43000);
  });
  it("does not add a bonus for an invalid code", () => {
    if (!device) throw new Error("Missing device");
    expect(quote(device, "128 GB", initialCondition, "INVALID").total).toBe(42500);
  });
  it("deducts screen, body and functional issues transparently", () => {
    if (!device) throw new Error("Missing device");
    expect(
      quote(device, "128 GB", {
        ...initialCondition,
        screen: 1,
        body: 1,
        issues: ["Battery health <80%"],
      }).total,
    ).toBe(39200);
  });
  it("supports Delhi NCR and Aligarh and rejects malformed or unserved pincodes", () => {
    for (const pin of ["110001", "121001", "122001", "201301", "202001"])
      expect(serviceable(pin)).toBe(true);
    for (const pin of ["400001", "11000", "11000x"]) expect(serviceable(pin)).toBe(false);
  });
  it("preserves device identities when refreshing estimates", () => {
    expect(devices.find((d) => d.id === "iphone15pro")?.name).toBe("iPhone 15 Pro");
    expect(devices.find((d) => d.id === "iphone11")?.name).toBe("iPhone 11");
    expect(new Set(devices.map((d) => d.id)).size).toBe(devices.length);
  });
  it("offers two-hour pickup windows", () => {
    expect(timeSlots).toEqual(["10 AM – 12 PM", "12 PM – 2 PM", "2 PM – 4 PM", "4 PM – 6 PM"]);
  });
  it.each([
    ["iphone18pro", [124000, 127000, 140000, 160000]],
    ["iphone18promax", [131000, 136000, 144000, 164000]],
  ] as const)("uses sourced Cashify variant values for %s", (id, values) => {
    const model = sourcedDevices.find((d) => d.id === id);
    if (!model) throw new Error(`Missing ${id}`);
    expect(model.storage).toEqual(["256 GB", "512 GB", "1 TB", "2 TB"]);
    expect(model.storage.map((storage) => quote(model, storage, initialCondition).total)).toEqual(values);
  });
});
