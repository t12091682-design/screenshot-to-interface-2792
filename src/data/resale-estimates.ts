import snapshot from "./resale-estimates.json";
import type { Device } from "./devices";

type Estimate = {
  values: Record<string, number>;
  kinds: Record<string, string>;
  reference: string;
  referenceModel: string;
  matched: boolean;
};

export const resaleEstimates: Record<string, Estimate> = snapshot.devices;
export const estimateChecked = snapshot.checked;

// References describe the best case, including all accessories. Existing quote
// bonuses must not be added on top of that advertised ceiling a second time.
export function applyResaleEstimate(device: Device): Device {
  const estimate = resaleEstimates[device.id];
  const first = device.storage[0];
  if (!estimate || !first || estimate.values[first] === undefined) return device;
  const extras = device.category === "phone" ? 1000 : 750;
  const price = Math.max(0, estimate.values[first] - extras);
  return {
    ...device,
    price,
    storagePriceOffsets: Object.fromEntries(
      device.storage.map((storage) => [
        storage,
        Math.max(0, (estimate.values[storage] ?? estimate.values[first] ?? 500) - extras) - price,
      ]),
    ),
  };
}

export function estimateIsComparable(deviceId: string, storage: string) {
  return resaleEstimates[deviceId]?.kinds[storage] !== "listed";
}