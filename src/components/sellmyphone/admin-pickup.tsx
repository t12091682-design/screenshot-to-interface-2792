import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, CheckCircle2, Clock3, MailWarning, Save, XCircle } from "lucide-react";
import { toast } from "sonner";
import { money } from "@/data/devices";
import {
  adminUpdatePickupStatus,
  assignPickup,
  getPickupDetail,
  managePaymentDispute,
  reviewInspection,
} from "@/lib/staff.functions";
import { pickupStatusLabels } from "@/lib/staff";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AssessmentReadout, formatStaffDate, PhotoGrid, StatusBadge } from "./staff-shared";

interface VendorChoice {
  userId: string;
  username: string;
  status: string;
  commissionRate: number;
}

export function AdminPickupDetail({
  pickupId,
  vendors,
  onBack,
  onChanged,
}: {
  pickupId: string;
  vendors: VendorChoice[];
  onBack: () => void;
  onChanged: () => Promise<unknown>;
}) {
  const fetchDetail = useServerFn(getPickupDetail);
  const detail = useQuery({
    queryKey: ["admin-pickup", pickupId],
    queryFn: () => fetchDetail({ data: { pickupId } }),
  });
  if (detail.isLoading) return <div className="staff-loading">Loading private pickup details…</div>;
  if (detail.error || !detail.data)
    return <div className="staff-form-error">Could not load this pickup.</div>;
  return (
    <AdminDetailLoaded
      key={`${pickupId}-${detail.data.pickup.updated_at}`}
      data={detail.data}
      vendors={vendors}
      onBack={onBack}
      onChanged={async () => {
        await onChanged();
        await detail.refetch();
      }}
    />
  );
}

function AdminDetailLoaded({
  data,
  vendors,
  onBack,
  onChanged,
}: {
  data: Awaited<ReturnType<typeof getPickupDetail>>;
  vendors: VendorChoice[];
  onBack: () => void;
  onChanged: () => Promise<unknown>;
}) {
  const { pickup, inspection } = data;
  const [vendorId, setVendorId] = useState(pickup.assigned_vendor_id ?? "");
  const [status, setStatus] = useState(pickup.status);
  const [purchasePrice, setPurchasePrice] = useState(String(pickup.purchase_price ?? ""));
  const [commission, setCommission] = useState(String(pickup.commission_amount ?? ""));
  const [reviewNotes, setReviewNotes] = useState(inspection?.review_notes ?? "");
  const [paymentStatus, setPaymentStatus] = useState(pickup.payment_status);
  const [paymentReference, setPaymentReference] = useState(pickup.payment_reference ?? "");
  const [disputeStatus, setDisputeStatus] = useState(pickup.dispute_status);
  const [disputeNotes, setDisputeNotes] = useState(pickup.dispute_notes ?? "");
  const [busy, setBusy] = useState("");
  const assignedName = vendors.find(
    (vendor) => vendor.userId === pickup.assigned_vendor_id,
  )?.username;

  const run = async (name: string, action: () => Promise<unknown>, message: string) => {
    setBusy(name);
    try {
      await action();
      await onChanged();
      toast.success(message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The change could not be saved.");
    } finally {
      setBusy("");
    }
  };
  const saveAssignment = () =>
    run(
      "assign",
      async () => {
        if (!vendorId) throw new Error("Choose an active vendor.");
        await assignPickup({ data: { pickupId: pickup.id, vendorId } });
      },
      "Pickup assigned.",
    );
  const saveStatus = () =>
    run(
      "status",
      () => adminUpdatePickupStatus({ data: { pickupId: pickup.id, status: status as never } }),
      "Pickup status updated.",
    );
  const review = (decision: "approved" | "rejected") =>
    run(
      "review",
      async () => {
        const price = purchasePrice === "" ? null : Number(purchasePrice);
        const vendorCommission = commission === "" ? null : Number(commission);
        await reviewInspection({
          data: {
            pickupId: pickup.id,
            decision,
            purchasePrice: price,
            commissionAmount: vendorCommission,
            reviewNotes,
          },
        });
      },
      decision === "approved"
        ? "Inspection approved and prices saved."
        : "Inspection returned for re-inspection.",
    );
  const savePayment = () =>
    run(
      "payment",
      () =>
        managePaymentDispute({
          data: {
            pickupId: pickup.id,
            paymentStatus: paymentStatus as never,
            paymentReference,
            disputeStatus: disputeStatus as never,
            disputeNotes,
          },
        }),
      "Payment and dispute details saved.",
    );

  return (
    <div className="staff-detail-stack">
      <Button variant="ghost" onClick={onBack} className="self-start">
        <ArrowLeft /> Back to dashboard
      </Button>
      <section className="staff-detail-heading">
        <div>
          <p className="section-kicker">Pickup request</p>
          <h2>{pickup.device}</h2>
          <p className="staff-reference">{pickup.request_reference}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge value={pickup.status} />
          <StatusBadge value={pickup.inspection_status} type="inspection" />
        </div>
      </section>

      <div className="staff-detail-grid">
        <section className="staff-panel">
          <h3>Seller and pickup</h3>
          <dl className="staff-definition-list">
            <div>
              <dt>Seller</dt>
              <dd>{pickup.name}</dd>
            </div>
            <div>
              <dt>Mobile</dt>
              <dd>
                <a href={`tel:+91${pickup.mobile}`}>+91 {pickup.mobile}</a>
              </dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>
                {pickup.address}, {pickup.pincode}
              </dd>
            </div>
            <div>
              <dt>Preferred time</dt>
              <dd>
                {pickup.preferred_date} · {pickup.preferred_slot}
              </dd>
            </div>
            <div>
              <dt>Payment preference</dt>
              <dd>{pickup.payment}</dd>
            </div>
            <div>
              <dt>Original estimate</dt>
              <dd>{money(pickup.estimated_price)}</dd>
            </div>
            <div>
              <dt>Assigned vendor</dt>
              <dd>{assignedName ?? "Unassigned"}</dd>
            </div>
            <div>
              <dt>Completed by</dt>
              <dd>{pickup.completed_by_username ?? "—"}</dd>
            </div>
          </dl>
        </section>
        <section className="staff-panel">
          <h3>Assignment and status</h3>
          <Label htmlFor="admin-vendor">Active vendor</Label>
          <select
            id="admin-vendor"
            value={vendorId}
            onChange={(event) => setVendorId(event.target.value)}
          >
            <option value="">Choose a vendor</option>
            {vendors
              .filter((vendor) => vendor.status === "active")
              .map((vendor) => (
                <option key={vendor.userId} value={vendor.userId}>
                  {vendor.username} · {vendor.commissionRate}% commission
                </option>
              ))}
          </select>
          <Button className="mt-3" onClick={saveAssignment} disabled={busy !== ""}>
            <Save /> {busy === "assign" ? "Assigning…" : "Assign pickup"}
          </Button>
          <Label htmlFor="admin-pickup-status" className="mt-6">
            Pickup status
          </Label>
          <select
            id="admin-pickup-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            {Object.entries(pickupStatusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <Button variant="outline" className="mt-3" onClick={saveStatus} disabled={busy !== ""}>
            Save status
          </Button>
        </section>
      </div>

      <section className="staff-panel">
        <h3>Inspection questionnaire</h3>
        {inspection ? (
          <>
            <p className="staff-muted">
              Submitted by {inspection.vendor_username} · {formatStaffDate(inspection.submitted_at)}
            </p>
            <div className="staff-inspection-identifiers">
              <div>
                <span>IMEI 1</span>
                <strong>{inspection.imei || "Not recorded"}</strong>
              </div>
              <div>
                <span>IMEI 2</span>
                <strong>{inspection.imei2 || "Not recorded"}</strong>
              </div>
              <div>
                <span>Vendor suggested price</span>
                <strong>
                  {inspection.suggested_price === null ? "—" : money(inspection.suggested_price)}
                </strong>
              </div>
            </div>
            <AssessmentReadout assessment={inspection.assessment} />
            <div className="staff-notes">
              <strong>Condition notes</strong>
              <p>{inspection.condition_notes || "No additional notes."}</p>
            </div>
          </>
        ) : (
          <p className="staff-muted">The assigned vendor has not submitted an inspection.</p>
        )}
      </section>

      <section className="staff-panel">
        <h3>Private device and seller-ID photos</h3>
        <p className="staff-muted">
          These links expire after five minutes. Seller documents are never public.
        </p>
        <PhotoGrid photos={data.photos} />
      </section>

      <section className="staff-panel">
        <h3>Approve inspection and set commercial terms</h3>
        <div className="staff-form-grid">
          <div>
            <Label htmlFor="purchase-price">Final purchase price (₹)</Label>
            <Input
              id="purchase-price"
              type="number"
              min="0"
              value={purchasePrice}
              onChange={(event) => setPurchasePrice(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="commission-amount">Vendor commission (₹)</Label>
            <Input
              id="commission-amount"
              type="number"
              min="0"
              value={commission}
              onChange={(event) => setCommission(event.target.value)}
              placeholder="Uses vendor rate if blank"
            />
          </div>
        </div>
        <Label htmlFor="review-notes" className="mt-4">
          Review notes
        </Label>
        <Textarea
          id="review-notes"
          value={reviewNotes}
          onChange={(event) => setReviewNotes(event.target.value)}
          placeholder="Approval notes or corrections needed"
        />
        <div className="flex flex-wrap gap-3 mt-4">
          <Button onClick={() => review("approved")} disabled={!inspection || busy !== ""}>
            <CheckCircle2 /> Approve inspection
          </Button>
          <Button
            variant="outline"
            onClick={() => review("rejected")}
            disabled={!inspection || busy !== ""}
          >
            <XCircle /> Reject / request re-inspection
          </Button>
        </div>
      </section>

      <section className="staff-panel">
        <h3>Payment and dispute management</h3>
        <div className="staff-form-grid">
          <div>
            <Label htmlFor="payment-status">Payment status</Label>
            <select
              id="payment-status"
              value={paymentStatus}
              onChange={(event) => setPaymentStatus(event.target.value)}
            >
              {["pending", "processing", "paid", "failed", "on_hold"].map((value) => (
                <option key={value} value={value}>
                  {value.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="payment-reference">Payment reference</Label>
            <Input
              id="payment-reference"
              value={paymentReference}
              onChange={(event) => setPaymentReference(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="dispute-status">Dispute status</Label>
            <select
              id="dispute-status"
              value={disputeStatus}
              onChange={(event) => setDisputeStatus(event.target.value)}
            >
              {["none", "open", "resolved", "rejected"].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Label htmlFor="dispute-notes" className="mt-4">
          Dispute notes
        </Label>
        <Textarea
          id="dispute-notes"
          value={disputeNotes}
          onChange={(event) => setDisputeNotes(event.target.value)}
        />
        <Button className="mt-4" onClick={savePayment} disabled={busy !== ""}>
          <MailWarning /> Save payment and dispute
        </Button>
      </section>

      <section className="staff-panel">
        <h3>Activity history</h3>
        {data.events.length ? (
          <ol className="staff-timeline">
            {data.events.map((event) => (
              <li key={event.id}>
                <Clock3 />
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
          <p className="staff-muted">No staff activity recorded yet.</p>
        )}
      </section>
    </div>
  );
}
