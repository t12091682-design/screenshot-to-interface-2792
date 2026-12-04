import { expandedDevices } from "./expanded-devices";
import { referenceDevices } from "./reference-devices";
import storageSpecifications from "./storage-specifications.json";
export type Category = "phone" | "laptop" | "tablet" | "watch";
export const categories: { id: Category; name: string; label: string }[] = [
  { id: "phone", name: "Phones", label: "Sell Phone" },
  { id: "laptop", name: "Laptops", label: "Sell Laptop" },
  { id: "tablet", name: "Tablets", label: "Sell Tablet" },
  { id: "watch", name: "Smartwatches", label: "Sell Watch" },
];
export const brands = [
  "Apple",
  "Samsung",
  "OnePlus",
  "Google",
  "Vivo",
  "Oppo",
  "Realme",
  "Xiaomi",
  "iQOO",
  "POCO",
  "Motorola",
  "Nothing",
  "TECNO",
  "Infinix",
];
export const cities = ["Delhi", "Noida", "Gurugram", "Faridabad", "Ghaziabad", "Aligarh"];
export interface Device {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  storage: string[];
  storagePriceOffsets?: Record<string, number>;
}
const primaryDevices: Device[] = [
  ["iphone15pro", "iPhone 15 Pro", "Apple", "phone", 52000],
  ["iphone15", "iPhone 15", "Apple", "phone", 36500],
  ["iphone14pro", "iPhone 14 Pro", "Apple", "phone", 42500],
  ["iphone14", "iPhone 14", "Apple", "phone", 28500],
  ["iphone13", "iPhone 13", "Apple", "phone", 22000],
  ["s24ultra", "Galaxy S24 Ultra", "Samsung", "phone", 58000],
  ["s24", "Galaxy S24", "Samsung", "phone", 35000],
  ["s23", "Galaxy S23", "Samsung", "phone", 26000],
  ["oneplus12", "OnePlus 12", "OnePlus", "phone", 32000],
  ["oneplus11", "OnePlus 11", "OnePlus", "phone", 23000],
  ["pixel8", "Pixel 8", "Google", "phone", 26500],
  ["pixel7", "Pixel 7", "Google", "phone", 18000],
  ["vivo", "Vivo X100", "Vivo", "phone", 30000],
  ["oppo", "Oppo Reno 11", "Oppo", "phone", 15000],
  ["realme", "Realme 12 Pro", "Realme", "phone", 13000],
  ["xiaomi", "Xiaomi 14", "Xiaomi", "phone", 34000],
  ["iqoo", "iQOO 12", "iQOO", "phone", 30000],
  ["poco", "POCO F6", "POCO", "phone", 18000],
  ["motorola", "Motorola Edge 50 Pro", "Motorola", "phone", 19000],
  ["nothing", "Nothing Phone (2)", "Nothing", "phone", 22000],
  ["tecno", "TECNO Camon 30", "TECNO", "phone", 10000],
  ["infinix", "Infinix GT 20 Pro", "Infinix", "phone", 12000],
  ["macbookm2", "MacBook Air M2", "Apple", "laptop", 52000],
  ["macbookm1", "MacBook Air M1", "Apple", "laptop", 35000],
  ["galaxybook", "Galaxy Book4", "Samsung", "laptop", 38000],
  ["ipad", "iPad Air (5th gen)", "Apple", "tablet", 28000],
  ["ipadpro", "iPad Pro 11-inch", "Apple", "tablet", 42000],
  ["galaxytab", "Galaxy Tab S9", "Samsung", "tablet", 32000],
  ["onepluspad", "OnePlus Pad", "OnePlus", "tablet", 18000],
  ["applewatch", "Apple Watch Series 9", "Apple", "watch", 19000],
  ["galaxywatch", "Galaxy Watch6", "Samsung", "watch", 9500],
  ["onepluswatch", "OnePlus Watch 2", "OnePlus", "watch", 11000],
].map(([id, name, brand, category, price]) => ({
  id: String(id),
  name: String(name),
  brand: String(brand),
  category: category as Category,
  price: Number(price),
  storage:
    category === "watch"
      ? ["GPS", "GPS + Cellular"]
      : category === "laptop"
        ? ["256 GB", "512 GB", "1 TB"]
        : ["128 GB", "256 GB", "512 GB"],
}));
const establishedDevices: Device[] = [
  ...primaryDevices,
  ...expandedDevices
    .filter((d) => !primaryDevices.some((p) => p.id === d.id))
    .map((d) => ({ ...d, storage: [...d.storage] })),
];
const catalogueDevices: Device[] = [
  ...establishedDevices,
  ...referenceDevices
    .filter((d) => !establishedDevices.some((p) => p.id === d.id))
    .map((d) => ({ ...d, storage: [...d.storage] })),
];
export const deviceStorageSpecifications: Record<string, { storage: string[]; sources: string[]; evidence: string }> = storageSpecifications;
export const devices: Device[] = catalogueDevices.map((device) => {
  const specification = deviceStorageSpecifications[device.id];
  if (!specification) return device;
  const storage = [...specification.storage];
  const storagePriceOffsets = Object.fromEntries(storage.map((capacity, index) => {
    const originalIndex = device.storage.indexOf(capacity);
    return [capacity, (originalIndex >= 0 ? originalIndex : index) * 3500];
  }));
  return {
    ...device,
    ...(device.id === "ipadpro" ? { name: "iPad Pro 11-inch (4th gen, 2022)" } : {}),
    storage,
    storagePriceOffsets,
  };
});
export const money = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
export interface Condition {
  on: boolean;
  screen: number;
  body: number;
  issues: string[];
  accessories: string[];
  age: number;
}
export const initialCondition: Condition = {
  on: true,
  screen: 0,
  body: 0,
  issues: [],
  accessories: [],
  age: 0,
};
export const issueDeductions: Record<string, number> = {
  "Battery health <80%": 1500,
  "Camera fault": 2500,
  "Speaker / Mic": 1000,
  "Face ID / Fingerprint": 3000,
  "Charging port": 1200,
};
export function quote(device: Device, storage: string, condition: Condition, promo = "") {
  const base = device.price + (device.storagePriceOffsets?.[storage] ?? Math.max(0, device.storage.indexOf(storage)) * 3500);
  const rows = [
    { label: "Device & variant value", amount: base },
    { label: "Power & functionality", amount: condition.on ? 0 : -Math.round(base * 0.65) },
    {
      label: "Screen condition",
      amount: -([0, 1000, Math.round(base * 0.25)][condition.screen] ?? 0),
    },
    { label: "Body condition", amount: -([0, 800, 3000][condition.body] ?? 0) },
    ...condition.issues.map((issue) => ({ label: issue, amount: -(issueDeductions[issue] ?? 0) })),
    { label: "Device age", amount: -([0, 1000, 2500, 4500][condition.age] ?? 0) },
    { label: "Accessories bonus", amount: condition.accessories.length * 250 },
    { label: "BONUS500 offer", amount: promo.trim().toUpperCase() === "BONUS500" ? 500 : 0 },
  ];
  return {
    rows,
    total: Math.max(
      500,
      rows.reduce((sum, row) => sum + row.amount, 0),
    ),
  };
}
export function serviceable(pincode: string) {
  return /^\d{6}$/.test(pincode) && /^(110|121|122|201|202)/.test(pincode);
}
export const timeSlots = ["10 AM – 12 PM", "12 PM – 2 PM", "2 PM – 4 PM", "4 PM – 6 PM"];
