import {
  Battery,
  BatteryMedium,
  BatteryWarning,
  BellOff,
  Bluetooth,
  Cable,
  Camera,
  Check,
  Circle,
  Code2,
  CreditCard,
  Droplets,
  FileText,
  Fingerprint,
  Gauge,
  Headphones,
  Home,
  LockKeyhole,
  Mic,
  Move3d,
  Package,
  PanelsTopLeft,
  PhoneCall,
  PlugZap,
  Power,
  Radio,
  ScanFace,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Speaker,
  Touchpad,
  Vibrate,
  Volume2,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  phoneFaults,
  phonePhysicalChoiceOptions,
  phoneAccessoryOptions,
  phoneAgeOptions,
  phoneAssessmentStages,
  type PhoneAssessmentDraft,
} from "@/data/devices";

const faultIcons: Record<string, LucideIcon> = {
  "Front Camera not working": Camera,
  "Back Camera not working": Camera,
  "Camera Glass Broken": Camera,
  "Volume Button not working": Volume2,
  "Silent Button not working": BellOff,
  "Power Button not working": Power,
  "Home / navigation buttons": Home,
  "Finger Touch not working": Fingerprint,
  "Face Sensor not working": ScanFace,
  "Proximity Sensor not working": Gauge,
  "Motion sensors": Move3d,
  "WiFi not working": Wifi,
  "Bluetooth not working": Bluetooth,
  "SIM / network": Radio,
  "SIM tray": CreditCard,
  "Carrier lock": LockKeyhole,
  "Speaker Faulty": Speaker,
  "Audio Receiver not working": PhoneCall,
  "Microphone not working": Mic,
  "Headphone jack": Headphones,
  "Charging Port not working": PlugZap,
  "Vibrator is not working": Vibrate,
  "Battery in Service (Health is less than 80%)": BatteryWarning,
  "Battery Health 80-85%": BatteryMedium,
  "Battery Faulty": Battery,
  "Battery swollen / overheating": BatteryWarning,
  "Water damage": Droplets,
  "Rooted / modified software": Code2,
};

const physicalIcons: Record<string, LucideIcon> = {
  "Light scratches on device screen": ScanLine,
  "Deep scratches on device screen": ScanLine,
  "Cracked/broken device screen": Smartphone,
  "Dead spots on device screen": Touchpad,
  "Visible lines on device screen": ScanLine,
  "Discoloration/patches on device screen": PanelsTopLeft,
  "Light scratches on device body": Smartphone,
  "Heavy scratches on device body": Smartphone,
  "Dents on device body": Smartphone,
  "Cracked/broken back panel": PanelsTopLeft,
  "Device panel missing/broken": PanelsTopLeft,
  "Bent device body/frame": Smartphone,
};
const accessoryIcons: Record<string, LucideIcon> = {
  "Original Box": Package,
  Charger: PlugZap,
  "Original Earphone": Headphones,
};
const accessoryLabels: Record<string, string> = {
  "Original Box": "Original Box with same IMEI",
  Charger: "Original Charger",
  "Original Earphone": "Original Earphones",
};

function ChoiceGrid<T extends string>({
  options,
  selected,
  onChange,
  noneLabel,
  label,
  kind,
}: {
  options: readonly T[];
  selected: readonly T[] | undefined;
  onChange: (selected: T[]) => void;
  noneLabel: string;
  label: string;
  kind: "physical" | "fault" | "accessory";
}) {
  const choices = selected ?? [];
  const toggle = (option: T) =>
    onChange(
      choices.includes(option) ? choices.filter((item) => item !== option) : [...choices, option],
    );
  return (
    <div className={`assessment-choice-grid assessment-${kind}-grid`} role="group" aria-label={label}>
      {options.map((option) => {
        const active = choices.includes(option);
        const Icon =
          kind === "physical"
            ? (physicalIcons[option] ?? Smartphone)
            : kind === "accessory"
              ? (accessoryIcons[option] ?? Package)
              : (faultIcons[option] ?? Smartphone);
        return (
          <Button
            key={option}
            variant="outline"
            aria-pressed={active}
            className={`assessment-choice-card ${active ? "choice-selected" : ""}`}
            onClick={() => toggle(option)}
          >
            <span className="assessment-card-check" aria-hidden="true">
              {active ? <Check size={13} /> : <Circle size={15} />}
            </span>
            <span className="assessment-card-visual" aria-hidden="true">
              <Icon size={54} strokeWidth={1.25} />
            </span>
            <span className="assessment-card-label">
              {kind === "accessory" ? (accessoryLabels[option] ?? option) : option}
            </span>
          </Button>
        );
      })}
      <Button
        variant="outline"
        aria-pressed={selected?.length === 0}
        className={`assessment-none-card ${selected?.length === 0 ? "choice-selected" : ""}`}
        onClick={() => onChange([])}
      >
        {selected?.length === 0 ? <Check size={17} /> : <Circle size={17} />}
        {noneLabel}
      </Button>
    </div>
  );
}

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
  const binary = (
    key: "on" | "calls" | "touch" | "originalScreen" | "unlocked" | "bill",
    title: string,
    detail: string,
  ) => (
    <fieldset className="assessment-question assessment-binary-question" key={key}>
      <legend>{title}</legend>
      <p>{detail}</p>
      <div className="assessment-binary">
        {[true, false].map((value) => (
          <Button
            key={String(value)}
            variant="outline"
            aria-pressed={draft[key] === value}
            className={draft[key] === value ? "choice-selected" : ""}
            onClick={() => update(key, value)}
          >
            <span className="assessment-radio" aria-hidden="true">
              {draft[key] === value && <span />}
            </span>
            {value ? "Yes" : "No"}
          </Button>
        ))}
      </div>
    </fieldset>
  );
  const heading =
    stage === 0
      ? "Tell us more about your device?"
      : stage === 1
        ? "Select screen/body defects that are applicable!"
        : stage === 2
          ? "Functional or Physical Problems"
          : "Do you have the following?";
  const subheading =
    stage === 0
      ? "Please answer a few questions about your device."
      : stage === 1
        ? "Please provide correct details"
        : stage === 2
          ? "Please choose appropriate condition to get accurate quote"
          : "Please select accessories which are available";
  return (
    <section className="phone-assessment" aria-label="Phone condition assessment">
      <div className="assessment-stage-label">
        Step {stage + 1} of 4 · {phoneAssessmentStages[stage]}
      </div>
      <header className="assessment-heading">
        <h2>{heading}</h2>
        <p>{subheading}</p>
      </header>
      {stage === 0 && (
        <div className="assessment-basic-list">
          {binary(
            "on",
            "Does your phone switch on?",
            "Check that your device powers on and is ready for inspection.",
          )}
          {binary(
            "calls",
            "Are you able to make and receive calls?",
            "Check your device for cellular network connectivity issues.",
          )}
          {binary(
            "touch",
            "Is your device's touch screen working properly?",
            "Check the touch screen functionality of your phone.",
          )}
          {binary(
            "originalScreen",
            "Is your phone's screen original?",
            'Pick "Yes" if screen was never changed or was changed by an Authorized Service Center. Pick "No" if screen was changed at a local shop.',
          )}
          {binary(
            "unlocked",
            "Can you remove the screen lock and sign out of iCloud / Google?",
            "Account locks must be removed before the sale can be completed. Never share your password.",
          )}
          {draft.unlocked === false && (
            <p className="assessment-note">
              <ShieldCheck size={18} /> You can continue the estimate, but please remove the account
              lock before pickup.
            </p>
          )}
        </div>
      )}
      {stage === 1 && (
        <ChoiceGrid
          kind="physical"
          label="Screen and body defects"
          options={phonePhysicalChoiceOptions}
          selected={draft.physicalDefects}
          onChange={(value) => update("physicalDefects", value)}
          noneLabel="No screen or body defects"
        />
      )}
      {stage === 2 && (
        <ChoiceGrid
          kind="fault"
          label="Functional or physical problems"
          options={phoneFaults}
          selected={draft.faults}
          onChange={(value) => update("faults", value)}
          noneLabel="No functional or physical problems"
        />
      )}
      {stage === 3 && (
        <>
          <ChoiceGrid
            kind="accessory"
            label="Available accessories"
            options={phoneAccessoryOptions}
            selected={draft.accessories}
            onChange={(value) => update("accessories", value)}
            noneLabel="None of these accessories"
          />
          <div className="assessment-history">
            {binary(
              "bill",
              "Do you have a valid purchase bill?",
              "Keep the bill ready if it is available.",
            )}
            <fieldset className="assessment-question">
              <legend>How old is your phone?</legend>
              <p>Choose the option closest to your purchase date.</p>
              <div className="assessment-history-options">
                {phoneAgeOptions.map((label, age) => (
                  <Button
                    key={label}
                    variant="outline"
                    aria-pressed={draft.age === age}
                    className={draft.age === age ? "choice-selected" : ""}
                    onClick={() => update("age", age)}
                  >
                    <span className="assessment-radio" aria-hidden="true">
                      {draft.age === age && <span />}
                    </span>
                    {label}
                  </Button>
                ))}
              </div>
            </fieldset>
            <fieldset className="assessment-question">
              <legend>Is your phone under manufacturer warranty?</legend>
              <p>Select your current warranty status.</p>
              <div className="assessment-history-options">
                {(["In warranty", "Out of warranty", "Not sure"] as const).map((value) => (
                  <Button
                    key={value}
                    variant="outline"
                    aria-pressed={draft.warranty === value}
                    className={draft.warranty === value ? "choice-selected" : ""}
                    onClick={() => update("warranty", value)}
                  >
                    <span className="assessment-radio" aria-hidden="true">
                      {draft.warranty === value && <span />}
                    </span>
                    {value}
                  </Button>
                ))}
              </div>
            </fieldset>
          </div>
          <p className="assessment-note assessment-document-note">
            <FileText size={18} /> Accessories, bill and warranty are verified during inspection.
          </p>
        </>
      )}
    </section>
  );
}
