import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileImage,
  MapPin,
  Phone,
  Save,
  Truck,
  Upload,
  UserRoundCheck,
} from "lucide-react";
import { toast } from "sonner";
import { incompleteInspectionStage, inspectionEvidenceErrors, submitInspectionSchema } from "@/lib/staff";
import { supabase } from "@/integrations/supabase/client";
import {
  createInspectionUpload,
  getPickupDetail,
  registerInspectionPhoto,
  submitInspection,
  updateVendorPickupStatus,
} from "@/lib/staff.functions";
import {
  derivePhoneAssessment,
  devices,
  money,
  phoneAssessmentStageComplete,
  phoneAssessmentStages,
  type PhoneAssessmentDraft,
} from "@/data/devices";
import { PhoneAssessmentForm } from "@/components/sellmyphone/phone-assessment";
import {
  AssessmentReadout,
  formatStaffDate,
  PhotoGrid,
  StatusBadge,
} from "@/components/sellmyphone/staff-shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/staff/vendor/$pickupId")({
  head: () => ({
    meta: [
      { title: "Assigned Pickup Inspection — CellZ" },
      {
        name: "description",
        content: "Vendor pickup status, device inspection and private evidence upload.",
      },
      { property: "og:title", content: "CellZ Vendor Inspection" },
      { property: "og:description", content: "Restricted assigned-pickup inspection." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: VendorPickupPage,
});

function VendorPickupPage() {
  const { pickupId } = Route.useParams();
  const fetchDetail = useServerFn(getPickupDetail);
  const detail = useQuery({
    queryKey: ["vendor-pickup", pickupId],
    queryFn: () => fetchDetail({ data: { pickupId } }),
  });
  if (detail.isLoading) return <div className="staff-loading">Loading assigned pickup…</div>;
  if (detail.error || !detail.data)
    return (
      <main className="staff-main">
        <Link to="/staff/vendor">
          <ArrowLeft /> Back
        </Link>
        <div className="staff-form-error">This pickup was not found or is not assigned to you.</div>
      </main>
    );
  return (
    <VendorInspection
      key={pickupId}
      data={detail.data}
      refresh={async () => {
        await detail.refetch();
      }}
    />
  );
}

function VendorInspection({
  data,
  refresh,
}: {
  data: Awaited<ReturnType<typeof getPickupDetail>>;
  refresh: () => Promise<unknown>;
}) {
  const { pickup, inspection } = data;
  const device = devices.find((item) => item.id === pickup.device_id);
  const isPhone = device?.category === "phone";
  const original = (inspection?.assessment ?? pickup.assessment) as PhoneAssessmentDraft | null;
  const [draft, setDraft] = useState<PhoneAssessmentDraft>(derivePhoneAssessment(original ?? {}));
  const [stage, setStage] = useState(0);
  const [imei, setImei] = useState(inspection?.imei ?? "");
  const [imei2, setImei2] = useState(inspection?.imei2 ?? "");
  const [conditionNotes, setConditionNotes] = useState(inspection?.condition_notes ?? "");
  const [suggestedPrice, setSuggestedPrice] = useState(
    inspection?.suggested_price?.toString() ?? "",
  );
  const [busy, setBusy] = useState("");
  const [submitError, setSubmitError] = useState("");
  const evidenceErrors = inspectionEvidenceErrors(data.photos.filter((photo) => photo.vendor_id === data.identity.userId));
  const locked = pickup.status === "completed" || pickup.inspection_status === "approved";

  const updateStatus = async (status: "on_the_way" | "arrived" | "inspection" | "completed") => {
    setBusy("status");
    try {
      await updateVendorPickupStatus({ data: { pickupId: pickup.id, status } });
      await refresh();
      toast.success(status === "completed" ? "Pickup marked completed." : "Pickup status updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update status.");
    } finally {
      setBusy("");
    }
  };
  const upload = async (event: ChangeEvent<HTMLInputElement>, kind: "device" | "id_proof") => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    setBusy(kind);
    try {
      for (const file of files) {
        if (
          !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
          file.size > 8 * 1024 * 1024
        )
          throw new Error("Use JPG, PNG or WebP images up to 8 MB.");
        const contentType = file.type as "image/jpeg" | "image/png" | "image/webp";
        const upload = await createInspectionUpload({
          data: { pickupId: pickup.id, kind, contentType, sizeBytes: file.size },
        });
        const { error } = await supabase.storage
          .from("inspection-evidence")
          .uploadToSignedUrl(upload.path, upload.token, file, { contentType });
        if (error) throw new Error("Photo upload failed. Check your connection and try again.");
        await registerInspectionPhoto({
          data: { pickupId: pickup.id, kind, contentType, sizeBytes: file.size, path: upload.path },
        });
      }
      await refresh();
      toast.success(
        kind === "id_proof" ? "Seller ID uploaded privately." : "Device photo uploaded privately.",
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Photo upload failed.");
    } finally {
      setBusy("");
    }
  };
  const submit = async () => {
    setSubmitError("");
    const missingStage = isPhone ? incompleteInspectionStage(draft) : -1;
    if (missingStage !== -1) {
      setStage(missingStage);
      setSubmitError(`Complete the ${phoneAssessmentStages[missingStage]} questions before submitting.`);
      document.querySelector(".vendor-assessment-wrap")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (evidenceErrors.length) {
      setSubmitError(evidenceErrors.join(" "));
      return;
    }
    const input = {
      pickupId: pickup.id,
      assessment: isPhone ? derivePhoneAssessment(draft) : pickup.condition,
      imei,
      imei2,
      conditionNotes,
      suggestedPrice: suggestedPrice ? Number(suggestedPrice) : null,
    };
    const validation = submitInspectionSchema.safeParse(input);
    if (!validation.success) {
      const invalidImei = validation.error.issues.some((issue) => issue.path[0] === "imei" || issue.path[0] === "imei2");
      setSubmitError(invalidImei ? "Each IMEI must contain exactly 15 digits, or be left empty." : "Use a whole-number purchase price from ₹0 to ₹10,000,000 and notes up to 2,000 characters.");
      return;
    }
    setBusy("submit");
    try {
      await submitInspection({
        data: validation.data,
      });
      await refresh();
      toast.success("Inspection submitted to the Master Admin for approval.");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Could not submit inspection. Please try again.");
    } finally {
      setBusy("");
    }
  };

  return (
    <main className="staff-main staff-detail-stack">
      <Link to="/staff/vendor" className="staff-back-link">
        <ArrowLeft /> Back to assigned pickups
      </Link>
      <section className="staff-detail-heading">
        <div>
          <p className="section-kicker">Assigned pickup</p>
          <h1>{pickup.device}</h1>
          <p className="staff-reference">{pickup.request_reference}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge value={pickup.status} />
          <StatusBadge value={pickup.inspection_status} type="inspection" />
        </div>
      </section>
      <div className="staff-detail-grid">
        <section className="staff-panel">
          <h2>Seller and pickup details</h2>
          <dl className="staff-definition-list">
            <div>
              <dt>Seller</dt>
              <dd>{pickup.name}</dd>
            </div>
            <div>
              <dt>Contact</dt>
              <dd>
                <a href={`tel:+91${pickup.mobile}`}>
                  <Phone /> +91 {pickup.mobile}
                </a>
              </dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>
                <MapPin /> {pickup.address}, {pickup.pincode}
              </dd>
            </div>
            <div>
              <dt>Preferred pickup</dt>
              <dd>
                {pickup.preferred_date} · {pickup.preferred_slot}
              </dd>
            </div>
            <div>
              <dt>Device to collect</dt>
              <dd>
                <strong>{pickup.device}</strong>
              </dd>
            </div>
            <div>
              <dt>Customer estimate</dt>
              <dd>{money(pickup.estimated_price)}</dd>
            </div>
            <div>
              <dt>Payment preference</dt>
              <dd>{pickup.payment}</dd>
            </div>
          </dl>
        </section>
        <section className="staff-panel">
          <h2>Update pickup status</h2>
          <p className="staff-muted">
            Move the job forward as you travel and inspect. Completion unlocks after Master Admin
            approval.
          </p>
          <div className="vendor-status-actions">
            <Button
              variant="outline"
              onClick={() => updateStatus("on_the_way")}
              disabled={locked || busy !== ""}
            >
              <Truck /> On the way
            </Button>
            <Button
              variant="outline"
              onClick={() => updateStatus("arrived")}
              disabled={locked || busy !== ""}
            >
              Arrived
            </Button>
            <Button
              variant="outline"
              onClick={() => updateStatus("inspection")}
              disabled={locked || busy !== ""}
            >
              <Camera /> Start inspection
            </Button>
            <Button
              onClick={() => updateStatus("completed")}
              disabled={
                pickup.inspection_status !== "approved" ||
                pickup.status === "completed" ||
                busy !== ""
              }
            >
              <CheckCircle2 /> Mark completed
            </Button>
          </div>
          {pickup.inspection_status !== "approved" && (
            <p className="staff-note">Master Admin approval is required before completion.</p>
          )}
          {pickup.completed_at && (
            <p className="staff-note">
              Completed by {pickup.completed_by_username} · {formatStaffDate(pickup.completed_at)}
            </p>
          )}
        </section>
      </div>

      {locked ? (
        <section className="staff-panel">
          <h2>Submitted inspection</h2>
          <AssessmentReadout assessment={inspection?.assessment ?? pickup.assessment} />
          <div className="staff-inspection-identifiers">
            <div>
              <span>IMEI 1</span>
              <strong>{inspection?.imei || "Not recorded"}</strong>
            </div>
            <div>
              <span>IMEI 2</span>
              <strong>{inspection?.imei2 || "Not recorded"}</strong>
            </div>
            <div>
              <span>Final purchase price</span>
              <strong>{money(pickup.purchase_price ?? 0)}</strong>
            </div>
            <div>
              <span>Your commission</span>
              <strong>{money(pickup.commission_amount ?? 0)}</strong>
            </div>
          </div>
          <p>{inspection?.condition_notes}</p>
        </section>
      ) : (
        <>
          <section className="staff-panel">
            <div className="staff-section-heading">
              <div>
                <h2>Private inspection evidence</h2>
                <p>
                  Upload clear device photos and one photo of the seller's ID. Never share these
                  images publicly.
                </p>
              </div>
            </div>
            <div className="staff-upload-grid">
              <Label className="staff-upload-box">
                <Camera />
                <strong>Device photos</strong>
                <span>JPG, PNG or WebP · up to 8 MB each</span>
                <Input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  multiple
                  onChange={(event) => upload(event, "device")}
                  disabled={busy !== ""}
                />
                <span className="staff-upload-action">
                  <Upload /> {busy === "device" ? "Uploading…" : "Choose device photos"}
                </span>
              </Label>
              <Label className="staff-upload-box">
                <UserRoundCheck />
                <strong>Seller ID photo</strong>
                <span>Private identity evidence for this pickup</span>
                <Input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  onChange={(event) => upload(event, "id_proof")}
                  disabled={busy !== ""}
                />
                <span className="staff-upload-action">
                  <Upload /> {busy === "id_proof" ? "Uploading…" : "Choose seller-ID photo"}
                </span>
              </Label>
            </div>
            <PhotoGrid photos={data.photos} />
          </section>

          {isPhone ? (
            <div className="vendor-assessment-wrap">
              <PhoneAssessmentForm draft={draft} stage={stage} onChange={setDraft} />
              <div className="vendor-assessment-nav">
                <Button
                  variant="outline"
                  onClick={() => setStage((value) => Math.max(0, value - 1))}
                  disabled={stage === 0}
                >
                  <ChevronLeft /> Previous
                </Button>
                {stage < 3 ? (
                  <Button
                    onClick={() => {
                      if (phoneAssessmentStageComplete(draft, stage)) {
                        setStage((value) => value + 1);
                        window.scrollTo({
                          top: document
                            .querySelector(".vendor-assessment-wrap")
                            ?.getBoundingClientRect().top
                            ? window.scrollY +
                              (document
                                .querySelector(".vendor-assessment-wrap")
                                ?.getBoundingClientRect().top ?? 0) -
                              90
                            : window.scrollY,
                          behavior: "smooth",
                        });
                      } else toast.error("Answer every question on this step.");
                    }}
                  >
                    Next: {phoneAssessmentStages[stage + 1]} <ChevronRight />
                  </Button>
                ) : (
                  <span>{phoneAssessmentStageComplete(draft, 3) ? "All inspection questions answered" : "Answer the remaining accessories and history questions"}</span>
                )}
              </div>
            </div>
          ) : (
            <section className="staff-panel">
              <h2>Customer-reported condition</h2>
              <AssessmentReadout assessment={pickup.condition} />
            </section>
          )}

          <section className="staff-panel">
            <h2>Inspection identifiers and notes</h2>
            <div className="staff-form-grid">
              <div>
                <Label htmlFor="vendor-imei">IMEI 1 (optional)</Label>
                <Input
                  id="vendor-imei"
                  inputMode="numeric"
                  maxLength={15}
                  value={imei}
                  onChange={(event) => setImei(event.target.value.replace(/\D/g, ""))}
                  placeholder="15-digit IMEI"
                />
              </div>
              <div>
                <Label htmlFor="vendor-imei2">IMEI 2 (optional)</Label>
                <Input
                  id="vendor-imei2"
                  inputMode="numeric"
                  maxLength={15}
                  value={imei2}
                  onChange={(event) => setImei2(event.target.value.replace(/\D/g, ""))}
                  placeholder="Second SIM IMEI, if any"
                />
              </div>
              <div>
                <Label htmlFor="suggested-price">Suggested purchase price (₹, optional)</Label>
                <Input
                  id="suggested-price"
                  type="number"
                  min="0"
                  value={suggestedPrice}
                  onChange={(event) => setSuggestedPrice(event.target.value)}
                />
              </div>
            </div>
            <Label htmlFor="condition-notes" className="mt-4">
              Condition notes
            </Label>
            <Textarea
              id="condition-notes"
              value={conditionNotes}
              onChange={(event) => setConditionNotes(event.target.value)}
              placeholder="Record verification results, damage, repairs or mismatches"
            />
            {submitError && <div className="staff-form-error mt-4" role="alert">{submitError}</div>}
            <Button
              className="mt-4"
              onClick={submit}
              disabled={busy !== ""}
            >
              <Save />{" "}
              {busy === "submit"
                ? "Submitting…"
                : inspection
                  ? "Resubmit inspection"
                  : "Submit inspection for approval"}
            </Button>
            <p className="staff-note">
              <FileImage /> {evidenceErrors.length ? evidenceErrors.join(" ") : "Device and seller-ID photos uploaded. Ready for submission."}
            </p>
          </section>
        </>
      )}
      <section className="staff-panel">
        <h2>Pickup activity</h2>
        {data.events.length ? (
          <ol className="staff-timeline">
            {data.events.map((event) => (
              <li key={event.id}>
                <CheckCircle2 />
                <div>
                  <strong>{event.event_type.replaceAll("_", " ")}</strong>
                  <p>
                    {event.actor_username} · {formatStaffDate(event.created_at)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="staff-muted">No staff activity yet.</p>
        )}
      </section>
    </main>
  );
}
