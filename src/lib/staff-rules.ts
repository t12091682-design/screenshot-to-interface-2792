export function canCompletePickup(inspectionStatus: string) {
  return inspectionStatus === "approved";
}

export function vendorCanOperatePickup(
  pickup: { assigned_vendor_id: string | null; status: string },
  vendorId: string,
) {
  return pickup.assigned_vendor_id === vendorId && pickup.status !== "completed";
}
