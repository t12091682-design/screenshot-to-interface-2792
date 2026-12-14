import { describe, it, expect } from "vitest";
import {
  availableSeries,
  browseDevices,
  cataloguePageSize,
  defaultCatalogueSort,
  deviceSeries,
} from "./catalogue";
import { devices } from "./devices";
describe("Phone catalogue series", () => {
  it("filters by company and model search", () => {
    const rows = browseDevices(devices, "phone", "Apple", "iPhone 15", "name");
    expect(rows.some((d) => d.id === "iphone15pro")).toBe(true);
    expect(rows.every((d) => d.brand === "Apple" && d.name.includes("15"))).toBe(true);
  });
  it("browses all companies without excluding Samsung or Apple", () => {
    const rows = browseDevices(devices, "phone", "All brands", "", "name");
    expect(rows.some((d) => d.brand === "Apple")).toBe(true);
    expect(rows.some((d) => d.brand === "Samsung")).toBe(true);
  });
  it("filters Android models by series before pagination", () => {
    const rows = browseDevices(devices, "phone", "Samsung", "", "name", "Galaxy S");
    expect(rows.some((d) => d.id === "s24ultra")).toBe(true);
    expect(rows.every((d) => deviceSeries(d) === "Galaxy S")).toBe(true);
  });
  it("keeps all models visible by default for every Android brand", () => {
    for (const brand of new Set(
      devices.filter((d) => d.category === "phone" && d.brand !== "Apple").map((d) => d.brand),
    )) {
      expect(browseDevices(devices, "phone", brand, "", "name")).toHaveLength(
        devices.filter((d) => d.category === "phone" && d.brand === brand).length,
      );
      expect(availableSeries(devices, "phone", brand).length).toBeGreaterThan(0);
    }
  });
  it("does not offer or apply a series filter for Apple or other categories", () => {
    expect(availableSeries(devices, "phone", "Apple")).toEqual([]);
    expect(availableSeries(devices, "laptop", "Samsung")).toEqual([]);
    expect(availableSeries(devices, "phone", "All brands")).toEqual([]);
    expect(browseDevices(devices, "phone", "Apple", "", "name", "Galaxy S")).toEqual(
      browseDevices(devices, "phone", "Apple", "", "name"),
    );
  });
  it("combines model search with series without changing model data", () => {
    const rows = browseDevices(devices, "phone", "Samsung", "S24", "name", "Galaxy S");
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((d) => d.name.includes("S24"))).toBe(true);
    for (const row of rows) expect(row).toBe(devices.find((d) => d.id === row.id));
  });
  it("groups common Android families independently", () => {
    const sample = { ...devices[0]!, category: "phone" as const };
    for (const [brand, name, expected] of [
      ["Samsung", "Galaxy Z Fold6", "Galaxy Z Fold"],
      ["Samsung", "Galaxy Z Flip6", "Galaxy Z Flip"],
      ["OnePlus", "OnePlus Nord CE 4", "Nord series"],
      ["Google", "Google Pixel 9 Pro", "Pixel 9 series"],
      ["Xiaomi", "Xiaomi Redmi Note 13", "Redmi Note series"],
      ["Vivo", "Vivo X100", "X series"],
      ["Nothing", "CMF by Nothing 1", "CMF series"],
    ])
      expect(deviceSeries({ ...sample, brand: brand!, name: name! })).toBe(expected);
  });
  it("sorts names A–Z and uses 24 models per page", () => {
    const rows = browseDevices(devices, "phone", "All brands", "", "name");
    expect(rows.map((d) => d.name)).toEqual(
      rows.map((d) => d.name).sort((a, b) => a.localeCompare(b, "en", { numeric: true })),
    );
    expect(cataloguePageSize).toBe(24);
  });
  it("opens in high-to-low price order without changing the result count", () => {
    expect(defaultCatalogueSort).toBe("high");
    const rows = browseDevices(devices, "phone", "All brands", "", defaultCatalogueSort);
    expect(rows).toHaveLength(devices.filter((device) => device.category === "phone").length);
    expect(rows.map((device) => device.price)).toEqual(
      rows.map((device) => device.price).sort((a, b) => b - a),
    );
  });
});
