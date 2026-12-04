import { Check, Circle, Smartphone, Camera, Package, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  phonePhysicalOptions,
  phoneCameraOptions,
  phoneFaults,
  phoneAccessoryOptions,
  phoneAgeOptions,
  phoneAssessmentStages,
  type PhoneAssessmentDraft,
} from "@/data/devices";

export function PhoneAssessmentForm({
  draft,
  stage,
  onChange,
}: {
  draft: PhoneAssessmentDraft;
  stage: number;
  onChange: (draft: PhoneAssessmentDraft) => void;
}) {
  const update = <K extends keyof PhoneAssessmentDraft>(key: K, value: PhoneAssessmentDraft[K]) =>
    onChange({ ...draft, [key]: value });
  const binary = (key: "on" | "calls" | "touch" | "unlocked" | "bill", title: string) => (
    <fieldset className="assessment-question" key={key}>
      <legend>{title}</legend>
      <div className="assessment-binary">
        {[true, false].map((value) => (
          <Button
            key={String(value)}
            variant="outline"
            aria-pressed={draft[key] === value}
            className={draft[key] === value ? "choice-selected" : ""}
            onClick={() => update(key, value)}
          >
            {draft[key] === value && <Check size={16} />}
            {value ? "Yes" : "No"}
          </Button>
        ))}
      </div>
    </fieldset>
  );
  const physical = (key: "screen" | "body" | "camera", title: string) => {
    const options =
      key === "camera"
        ? phoneCameraOptions
        : [
            ...phonePhysicalOptions,
            ...(key === "screen"
              ? [
                  {
                    value: "duplicate" as const,
                    label: "Copy / duplicate display",
                    detail: "Replaced with a non-original screen",
                  },
                ]
              : [
                  {
                    value: "bent" as const,
                    label: "Body bent",
                    detail: "The frame is bent or warped",
                  },
                ]),
          ];
    const Icon = key === "camera" ? Camera : Smartphone;
    return (
      <fieldset className="assessment-question" key={key}>
        <legend>{title}</legend>
        <div className="assessment-option-list">
          {options.map((option) => (
            <Button
              key={option.value}
              variant="outline"
              aria-pressed={draft[key] === option.value}
              className={`assessment-option ${draft[key] === option.value ? "choice-selected" : ""}`}
              onClick={() => onChange({ ...draft, [key]: option.value })}
            >
              <Icon size={24} aria-hidden="true" />
              <span>
                <strong>{option.label}</strong>
                <small>{option.detail}</small>
              </span>
              {draft[key] === option.value ? <Check size={18} /> : <Circle size={18} />}
            </Button>
          ))}
        </div>
      </fieldset>
    );
  };
  return (
    <section className="phone-assessment" aria-label="Phone condition assessment">
      <div className="assessment-stage-label">
        Check {stage + 1} of 4 · {phoneAssessmentStages[stage]}
      </div>
      <h2>
        {
          [
            "Let’s start with the essentials.",
            "Anything not working?",
            "How does your phone look?",
            "What comes with your phone?",
          ][stage]
        }
      </h2>
      {stage === 0 && (
        <>
          {binary("on", "Does your phone switch on?")}
          {binary("calls", "Can you make and receive calls?")}
          {binary("touch", "Does the screen and touch work properly?")}
          {binary("unlocked", "Can you remove the screen lock and sign out of iCloud / Google?")}
          {draft.unlocked === false && (
            <p className="assessment-note">
              <ShieldCheck size={18} /> Account locks must be removed before a sale can be
              completed. Never share your password.
            </p>
          )}
        </>
      )}
      {stage === 1 && (
        <fieldset className="assessment-question">
          <legend>Which parts have a problem?</legend>
          <div className="assessment-fault-grid">
            {phoneFaults.map((fault) => {
              const selected = draft.faults?.includes(fault) ?? false;
              return (
                <Button
                  key={fault}
                  variant="outline"
                  aria-pressed={selected}
                  className={selected ? "choice-selected" : ""}
                  onClick={() =>
                    update(
                      "faults",
                      selected
                        ? (draft.faults?.filter((item) => item !== fault) ?? [])
                        : [...(draft.faults ?? []), fault],
                    )
                  }
                >
                  {selected ? <Check size={16} /> : <Circle size={16} />}
                  {fault}
                </Button>
              );
            })}
            <Button
              variant="outline"
              aria-pressed={draft.faults?.length === 0}
              className={draft.faults?.length === 0 ? "choice-selected" : ""}
              onClick={() => update("faults", [])}
            >
              {draft.faults?.length === 0 ? <Check size={16} /> : <Circle size={16} />}No functional
              issues
            </Button>
          </div>
        </fieldset>
      )}
      {stage === 2 && (
        <>
          {physical("screen", "How is the screen’s physical condition?")}
          {physical("body", "How is the body’s physical condition?")}
          {physical("camera", "What is the condition of the main camera?")}
        </>
      )}
      {stage === 3 && (
        <>
          <fieldset className="assessment-question">
            <legend>What accessories are available?</legend>
            <div className="assessment-option-list">
              {phoneAccessoryOptions.map((accessory) => {
                const selected = draft.accessories?.includes(accessory) ?? false;
                return (
                  <Button
                    key={accessory}
                    variant="outline"
                    aria-pressed={selected}
                    className={`assessment-option ${selected ? "choice-selected" : ""}`}
                    onClick={() =>
                      update(
                        "accessories",
                        selected
                          ? (draft.accessories?.filter((item) => item !== accessory) ?? [])
                          : [...(draft.accessories ?? []), accessory],
                      )
                    }
                  >
                    <Package size={22} />
                    <span>
                      <strong>
                        {accessory === "Charger"
                          ? "Original Charger"
                          : accessory === "Original Box"
                            ? "Box"
                            : accessory}
                      </strong>
                    </span>
                    {selected ? <Check size={18} /> : <Circle size={18} />}
                  </Button>
                );
              })}
              <Button
                variant="outline"
                aria-pressed={draft.accessories?.length === 0}
                className={`assessment-option ${draft.accessories?.length === 0 ? "choice-selected" : ""}`}
                onClick={() => update("accessories", [])}
              >
                <Package size={22} />
                <span>
                  <strong>None of the above</strong>
                </span>
                {draft.accessories?.length === 0 ? <Check size={18} /> : <Circle size={18} />}
              </Button>
            </div>
          </fieldset>
          {binary("bill", "Do you have a valid purchase bill?")}
          <fieldset className="assessment-question">
            <legend>How old is your phone?</legend>
            <div className="assessment-binary">
              {phoneAgeOptions.map((label, age) => (
                <Button
                  key={label}
                  variant="outline"
                  aria-pressed={draft.age === age}
                  className={draft.age === age ? "choice-selected" : ""}
                  onClick={() => update("age", age)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </fieldset>
          <fieldset className="assessment-question">
            <legend>Is your phone under manufacturer warranty?</legend>
            <div className="assessment-binary">
              {(["In warranty", "Out of warranty", "Not sure"] as const).map((value) => (
                <Button
                  key={value}
                  variant="outline"
                  aria-pressed={draft.warranty === value}
                  className={draft.warranty === value ? "choice-selected" : ""}
                  onClick={() => update("warranty", value)}
                >
                  {value}
                </Button>
              ))}
            </div>
          </fieldset>
        </>
      )}
    </section>
  );
}
