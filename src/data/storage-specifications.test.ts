import { describe, expect, it } from "vitest";
import { maximumQuote } from "./quote-visibility";
import { resaleEstimates } from "./resale-estimates";
import { devices, deviceStorageSpecifications } from "./devices";

describe("Model-specific internal storage", () => {
  it("covers every device with sourced, unique internal capacities", () => {
    expect(devices).toHaveLength(1323);
    for (const device of devices) {
      const spec = deviceStorageSpecifications[device.id];
      expect(spec, device.id).toBeDefined();
      expect(spec?.sources.length, device.id).toBeGreaterThan(0);
      expect(device.storage.length, device.id).toBeGreaterThan(0);
      expect(new Set(device.storage).size).toBe(device.storage.length);
      for (const capacity of device.storage) expect(capacity).toMatch(/^\d+ (GB|TB)$/);
    }
  });
  it.each([
    ["iphone15pro", ["128 GB", "256 GB", "512 GB", "1 TB"]],
    ["iphone11", ["64 GB", "128 GB", "256 GB"]],
    ["ipad", ["64 GB", "256 GB"]],
    ["s24ultra", ["256 GB", "512 GB", "1 TB"]],
    ["motorola", ["256 GB"]],
    ["applewatch", ["64 GB"]],
    ["galaxywatch", ["16 GB"]],
    ["onepluswatch", ["32 GB"]],
    ["xiaomiredminote7pro", ["64 GB", "128 GB"]],
  ])("uses published capacities for %s", (id, capacities) => {
    expect(devices.find((device) => device.id === id)?.storage).toEqual(capacities);
  });
  it("uses the refreshed capacity-specific ceiling after storage assembly", () => {
    const device = devices.find((item) => item.id === "s24ultra");
    if (!device) throw new Error("Missing Galaxy S24 Ultra");
    expect(maximumQuote(device, "256 GB")).toBe(resaleEstimates[device.id]?.values["256 GB"]);
    expect(maximumQuote(device, "512 GB")).toBe(resaleEstimates[device.id]?.values["512 GB"]);
  });
});