import { type Device } from "./devices";
export type CatalogueSort = "popular" | "name" | "high" | "low";
export const defaultCatalogueSort = "high";
export const cataloguePageSize = 24;
export function deviceSeries(device: Device): string | undefined {
  if (device.category !== "phone" || device.brand === "Apple") return undefined;
  const name = device.name.toLowerCase();
  switch (device.brand) {
    case "Samsung": {
      if (/galaxy z.*fold/.test(name)) return "Galaxy Z Fold";
      if (/galaxy z.*flip/.test(name)) return "Galaxy Z Flip";
      const family = name.match(/galaxy\s+(note|[samfj])/);
      return family
        ? `Galaxy ${family[1]?.toUpperCase() === "NOTE" ? "Note" : family[1]?.toUpperCase()}`
        : "Other Galaxy";
    }
    case "Google": {
      const generation = name.match(/pixel\s*(\d+)/)?.[1];
      return generation ? `Pixel ${generation} series` : "Other Pixel";
    }
    case "OnePlus":
      return name.includes("nord")
        ? "Nord series"
        : name.includes("open")
          ? "Open series"
          : "Number series";
    case "Vivo":
      return `${name.match(/vivo\s*([vytxsuz])/i)?.[1]?.toUpperCase() ?? "Other"} series`;
    case "Oppo":
      return name.includes("reno")
        ? "Reno series"
        : name.includes("find")
          ? "Find series"
          : `${name.match(/oppo\s*([afkr])/i)?.[1]?.toUpperCase() ?? "Other"} series`;
    case "Realme":
      return name.includes("narzo")
        ? "Narzo series"
        : name.includes("gt")
          ? "GT series"
          : /realme\s*c\d/.test(name)
            ? "C series"
            : /realme\s*p\d/.test(name)
              ? "P series"
              : "Number series";
    case "Xiaomi":
      return name.includes("redmi note")
        ? "Redmi Note series"
        : /redmi\s*a\d/.test(name)
          ? "Redmi A series"
          : name.includes("redmi")
            ? "Redmi series"
            : "Xiaomi / Mi series";
    case "iQOO":
      return name.includes("neo")
        ? "Neo series"
        : /iqoo\s*z/.test(name)
          ? "Z series"
          : "Number series";
    case "POCO":
      return `${name.match(/poco\s*([cfmx])/i)?.[1]?.toUpperCase() ?? "Other"} series`;
    case "Motorola":
      return name.includes("edge")
        ? "Edge series"
        : name.includes("razr")
          ? "Razr series"
          : /moto\s*g/.test(name)
            ? "Moto G series"
            : /moto\s*e/.test(name)
              ? "Moto E series"
              : name.includes("one")
                ? "Motorola One"
                : "Other Motorola";
    case "Nothing":
      return name.includes("cmf") ? "CMF series" : "Phone series";
    case "TECNO":
      return `${["camon", "phantom", "pova", "spark", "pop"].find((family) => name.includes(family))?.replace(/^./, (letter) => letter.toUpperCase()) ?? "Other"} series`;
    case "Infinix":
      return `${
        ["gt", "hot", "note", "zero", "smart"]
          .find((family) => name.includes(family))
          ?.replace(/^./, (letter) => letter.toUpperCase())
          .replace(/^Gt$/, "GT") ?? "Other"
      } series`;
    default:
      return "Other series";
  }
}
export function availableSeries(all: Device[], category: string, brand: string) {
  if (category !== "phone" || brand === "Apple" || brand === "All brands") return [];
  return [
    ...new Set(all.filter((d) => d.category === category && d.brand === brand).map(deviceSeries)),
  ]
    .filter((series): series is string => Boolean(series))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
}
export function browseDevices(
  all: Device[],
  category: string,
  brand: string,
  query: string,
  sort: string,
  series = "All series",
) {
  return all
    .filter(
      (d) =>
        d.category === category &&
        (brand === "All brands" || d.brand === brand) &&
        d.name.toLowerCase().includes(query.trim().toLowerCase()) &&
        (category !== "phone" ||
          brand === "Apple" ||
          brand === "All brands" ||
          series === "All series" ||
          deviceSeries(d) === series),
    )
    .sort((a, b) =>
      sort === "high"
        ? b.price - a.price
        : sort === "low"
          ? a.price - b.price
          : sort === "name"
            ? a.name.localeCompare(b.name, "en", { numeric: true })
            : 0,
    );
}
