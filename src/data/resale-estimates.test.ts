import { describe, expect, it } from "vitest";
import { devices, initialCondition, quote, phoneAccessoryOptions } from "./devices";
import { maximumQuote } from "./quote-visibility";
import { estimateIsComparable, resaleEstimates } from "./resale-estimates";

describe("Cashify-based resale estimates", () => {
  it("uses the checked iPhone 14 Pro model-page reference for 128 GB without adding extras again", () => {
    const device = devices.find((item) => item.id === "iphone14pro");
    if (!device) throw new Error("Missing iPhone 14 Pro");
    expect(resaleEstimates[device.id]?.values["128 GB"]).toBe(39880);
    expect(estimateIsComparable(device.id, "128 GB")).toBe(false);
    expect(maximumQuote(device, "128 GB")).toBe(39880);
    expect(quote(device, "128 GB", initialCondition).total).toBe(38880);
  });

  it("covers every existing model and every selectable variant", () => {
    expect(Object.keys(resaleEstimates)).toHaveLength(devices.length);
    for (const device of devices) {
      for (const storage of device.storage) {
        const estimate = resaleEstimates[device.id];
        expect(estimate, device.name).toBeDefined();
        expect(estimate?.reference, device.name).toMatch(/^https:\/\/www\.cashify\.in\/sell-old-/);
        expect(estimate?.values[storage], `${device.name} ${storage}`).toBeGreaterThanOrEqual(500);
        expect(maximumQuote(device, storage)).toBe(estimate?.values[storage]);
      }
    }
  });

  it("does not double-count accessories on top of the reference ceiling", () => {
    const device = devices.find((item) => item.id === "iphone14pro");
    if (!device) throw new Error("Missing iPhone 14 Pro");
    const condition = { ...initialCondition, accessories: [...phoneAccessoryOptions, "Valid GST Bill"] };
    expect(quote(device, "128 GB", condition).total).toBe(resaleEstimates[device.id]?.values["128 GB"]);
    expect(quote(device, "128 GB", { ...condition, screen: 1 }).total).toBe(
      (resaleEstimates[device.id]?.values["128 GB"] ?? 0) - 1000,
    );
  });

  it("labels generated values as approximate instead of a published price", () => {
    const generated = Object.entries(resaleEstimates).find(([, value]) =>
      Object.values(value.kinds).includes("approximate"),
    );
    if (!generated) throw new Error("Expected comparable estimates");
    const storage = Object.keys(generated[1].kinds).find((key) => generated[1].kinds[key] === "approximate");
    if (!storage) throw new Error("Missing generated capacity");
    expect(estimateIsComparable(generated[0], storage)).toBe(true);
  });
});