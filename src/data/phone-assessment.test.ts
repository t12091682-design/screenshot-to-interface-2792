import { describe, expect, it } from "vitest";
import {
  phoneAssessmentSchema,
  phoneAssessmentStageComplete,
  conditionFromPhoneAssessment,
  phonePhysicalOptions,
  phoneCameraOptions,
  phoneAccessoryOptions,
  devices,
  quote,
  type PhoneAssessment,
} from "./devices";

const complete: PhoneAssessment = {
  on: true,
  calls: true,
  touch: true,
  unlocked: true,
  screen: "flawless",
  body: "flawless",
  camera: "flawless",
  faults: [],
  accessories: [],
  bill: false,
  age: 0,
  warranty: "Not sure",
};

describe("Reference phone assessment", () => {
  it("requires explicit basic answers but accepts No", () => {
    expect(phoneAssessmentStageComplete({}, 0)).toBe(false);
    expect(
      phoneAssessmentStageComplete({ on: false, calls: false, touch: false, unlocked: false }, 0),
    ).toBe(true);
  });
  it("requires an explicit faults choice and supports no issues", () => {
    expect(phoneAssessmentStageComplete({}, 1)).toBe(false);
    expect(phoneAssessmentStageComplete({ faults: [] }, 1)).toBe(true);
  });
  it("supports all reference screen choices including duplicate display", () => {
    expect(phonePhysicalOptions.map((option) => option.value)).toEqual([
      "flawless",
      "good",
      "average",
      "below-average",
    ]);
    expect(phoneAssessmentSchema.safeParse({ ...complete, screen: "duplicate" }).success).toBe(
      true,
    );
  });
  it("supports bent body separately from a duplicate screen", () => {
    expect(phoneAssessmentSchema.safeParse({ ...complete, body: "bent" }).success).toBe(true);
    expect(phoneAssessmentSchema.safeParse({ ...complete, body: "duplicate" }).success).toBe(false);
  });
  it("supports four main-camera grades", () => {
    expect(phoneCameraOptions.map((option) => option.value)).toEqual([
      "flawless",
      "good",
      "average",
      "below-average",
    ]);
  });
  it("includes box, charger and original earphone and permits none", () => {
    expect(phoneAccessoryOptions).toEqual(["Original Box", "Charger", "Original Earphone"]);
    expect(phoneAssessmentSchema.safeParse(complete).success).toBe(true);
  });
  it("does not allow missing age, bill, warranty or accessories", () => {
    for (const key of ["age", "bill", "warranty", "accessories"] as const) {
      const draft: Partial<PhoneAssessment> = { ...complete };
      delete draft[key];
      expect(phoneAssessmentStageComplete(draft, 3)).toBe(false);
    }
  });
  it("rejects unknown or duplicate faults and invalid ages", () => {
    expect(phoneAssessmentSchema.safeParse({ ...complete, faults: ["unknown"] }).success).toBe(
      false,
    );
    expect(
      phoneAssessmentSchema.safeParse({ ...complete, faults: ["Speaker", "Speaker"] }).success,
    ).toBe(false);
    expect(phoneAssessmentSchema.safeParse({ ...complete, age: 4 }).success).toBe(false);
  });
  it("preserves the existing flawless iPhone 14 Pro estimate", () => {
    const device = devices.find((item) => item.id === "iphone14pro");
    if (!device) throw new Error("Missing iPhone 14 Pro");
    expect(quote(device, "128 GB", conditionFromPhoneAssessment(complete)).total).toBe(42500);
  });
  it("does not double-deduct main camera and microphone/speaker faults", () => {
    const condition = conditionFromPhoneAssessment({
      ...complete,
      camera: "below-average",
      faults: ["Rear camera", "Front camera", "Speaker", "Microphone"],
    });
    expect(condition.issues).toEqual(["Camera fault", "Speaker / Mic"]);
  });
});
