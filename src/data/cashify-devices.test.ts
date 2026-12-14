import { describe, expect, it } from "vitest";
import { brands, devices, initialCondition, quote } from "./devices";
import { cashifyDevices } from "./sourced-devices";
import { sourcedPictures } from "./sourced-pictures";
import { resaleEstimates } from "./resale-estimates";
import { maximumQuote } from "./quote-visibility";
import coverage from "./cashify-coverage.json";

describe("Cashify catalogue expansion for existing CellZ brands", () => {
  it("adds 533 unique models only for the existing fourteen brands", () => {
    expect(cashifyDevices).toHaveLength(533);
    expect(coverage.total).toBe(533);
    expect(new Set(cashifyDevices.map((device) => device.brand))).toEqual(new Set(brands));
    expect(new Set(cashifyDevices.map((device) => device.id)).size).toBe(533);
    for (const excluded of ["Lenovo", "Nokia", "Honor", "Asus", "LG"]) {
      expect(devices.some((device) => device.brand === excluded)).toBe(false);
    }
  });

  it("makes every imported model selectable with its own photo and source", () => {
    for (const device of cashifyDevices) {
      expect(devices.some((item) => item.id === device.id), device.name).toBe(true);
      expect(sourcedPictures[device.id], device.name).toMatch(/^\/__l5e\/assets-v1\//);
      expect(coverage.counts[device.brand as keyof typeof coverage.counts]).toBe(
        cashifyDevices.filter((item) => item.brand === device.brand).length,
      );
    }
    expect(coverage.pageFailures).toEqual([]);
    expect(coverage.imageFailures).toEqual([]);
  });

  it("uses Cashify's real iPhone 6 storage values", () => {
    const device = cashifyDevices.find((item) => item.id === "iphone6");
    if (!device) throw new Error("Missing iPhone 6");
    expect(device.storage).toEqual(["16 GB", "32 GB", "64 GB", "128 GB"]);
    expect(device.storage.map((storage) => quote(device, storage, initialCondition).total)).toEqual([
      5780, 6840, 6860, 7280,
    ]);
  });

  it("consolidates the duplicate Vivo X500 Pro Max listings and their capacities", () => {
    const matches = devices.filter((device) => device.name === "Vivo X500 Pro Max");
    expect(matches).toHaveLength(1);
    expect(matches[0]?.storage).toEqual(["256 GB", "512 GB"]);
  });

  it.each([
    ["OnePlus 12R", "oneplus12r5g", "OnePlus 12R 5G", "128 GB"],
    ["POCO F6 5G", "poco", "POCO F6", "256 GB"],
    ["Nothing Phone 2a Plus", "nothing2aplus5g", "Nothing 2a Plus 5G", "256 GB"],
  ] as const)(
    "keeps the established identity and refreshed estimate for %s",
    (alias, id, establishedName, storage) => {
      expect(devices.some((device) => device.name === alias)).toBe(false);
      const established = devices.find((device) => device.id === id);
      if (!established) throw new Error(`Missing ${id}`);
      expect(established.name).toBe(establishedName);
      expect(maximumQuote(established, storage)).toBe(resaleEstimates[id]?.values[storage]);
    },
  );
});
