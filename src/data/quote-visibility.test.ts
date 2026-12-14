import { describe, expect, it } from "vitest";
import { devices, initialCondition } from "./devices";
import { maximumQuote, requestedQuote } from "./quote-visibility";

const phone = devices.find((device) => device.id === "iphone14pro");
if (!phone) throw new Error("Missing iPhone 14 Pro fixture");

describe("Pre-assessment maximum estimate", () => {
  it("shows the iPhone 14 Pro 128 GB maximum as ₹43,500 (pristine, all extras and bill) before condition answers", () => {
    expect(maximumQuote(phone, "128 GB")).toBe(43500);
  });

  it("updates the maximum when the visitor chooses another storage variant", () => {
    const pro = devices.find((device) => device.id === "iphone18pro");
    if (!pro) throw new Error("Missing iPhone 18 Pro fixture");
    expect(maximumQuote(pro, "256 GB")).toBe(125000);
    expect(maximumQuote(pro, "512 GB")).toBe(128000);
    expect(maximumQuote(pro, "1 TB")).toBe(141000);
    expect(maximumQuote(pro, "2 TB")).toBe(161000);
  });

  it("has no estimate until a device is selected", () => {
    expect(maximumQuote(undefined, "128 GB")).toBeUndefined();
  });
});

describe("Condition-adjusted quote", () => {
  it.each([0, 1, 2])("hides the adjusted quote at discovery/selection/condition stage %i", (step) => {
    expect(requestedQuote(step, phone, "128 GB", initialCondition)).toBeUndefined();
  });
  it("reveals the condition-adjusted estimate at the quote stage", () => {
    expect(requestedQuote(3, phone, "128 GB", initialCondition)?.total).toBe(42500);
  });
  it("keeps the requested price available while arranging pickup", () => {
    expect(requestedQuote(4, phone, "128 GB", initialCondition)?.total).toBe(42500);
  });
  it("hides the adjusted quote again when returning to condition questions", () => {
    expect(requestedQuote(3, phone, "128 GB", initialCondition)?.total).toBe(42500);
    expect(requestedQuote(2, phone, "128 GB", initialCondition)).toBeUndefined();
  });
  it("applies the same adjusted-quote rule to non-phone devices", () => {
    const laptop = devices.find((device) => device.category === "laptop");
    if (!laptop || !laptop.storage[0]) throw new Error("Missing laptop fixture");
    expect(maximumQuote(laptop, laptop.storage[0])).toBe(laptop.price + 750);
    expect(requestedQuote(2, laptop, laptop.storage[0], initialCondition)).toBeUndefined();
    expect(requestedQuote(3, laptop, laptop.storage[0], initialCondition)?.total).toBe(laptop.price);
  });
});
