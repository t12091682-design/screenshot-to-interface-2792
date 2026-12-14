import { initialCondition, phoneAccessoryOptions, quote, type Condition, type Device } from "./devices";

// The selected device and variant can show their best-case value before assessment.
export function maximumQuote(device: Device | undefined, storage: string) {
  if (!device) return undefined;
  // Best case includes every extra the assessment can credit for this category.
  const extras =
    device.category === "phone"
      ? [...phoneAccessoryOptions, "Valid GST Bill"]
      : ["Original Box", "Charger", "Valid GST Bill"];
  return quote(device, storage, { ...initialCondition, accessories: extras }).total;
}

// The condition-adjusted quote remains available from the quote stage onward.
export function requestedQuote(
  step: number,
  device: Device | undefined,
  storage: string,
  condition: Condition,
  promo = "",
) {
  return step >= 3 && device ? quote(device, storage, condition, promo) : undefined;
}
