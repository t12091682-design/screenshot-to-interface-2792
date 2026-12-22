import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";
import { RemovePickupButton } from "./remove-pickup-button";

const { remove } = vi.hoisted(() => ({ remove: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => remove }));
vi.mock("@/lib/staff.functions", () => ({ deleteFakePickup: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), warning: vi.fn(), error: vi.fn() } }));

const pickup = { id: "lead-id", name: "Test seller", request_reference: "TEST-LEAD", status: "requested", payment_status: "pending", paid_at: null, payment_reference: null, purchase_price: null, commission_amount: null, dispute_status: "none" };
function setup(overrides = {}) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const onRemoved = vi.fn();
  render(<QueryClientProvider client={client}><RemovePickupButton pickup={{ ...pickup, ...overrides }} onRemoved={onRemoved} /></QueryClientProvider>);
  return { invalidate, onRemoved };
}
beforeEach(() => { remove.mockReset(); });
afterEach(cleanup);

describe("Admin lead removal confirmation", () => {
  it("keeps a lead without saving when Admin chooses No", async () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Remove lead" }));
    fireEvent.click(screen.getByRole("button", { name: "No, keep lead" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(remove).not.toHaveBeenCalled();
  });
  it("saves permanent removal only after Yes and refreshes affected lists", async () => {
    remove.mockResolvedValue({ success: true, photoCleanupPending: false });
    const { invalidate, onRemoved } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Remove lead" }));
    expect(remove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Yes, remove permanently" }));
    await waitFor(() => expect(onRemoved).toHaveBeenCalledOnce());
    expect(remove).toHaveBeenCalledExactlyOnceWith({ data: { pickupId: "lead-id" } });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["admin-dashboard"] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["vendor-dashboard"] });
  });
  it("keeps the dialog open with an actionable failure instead of claiming deletion", async () => {
    remove.mockRejectedValue(new Error("The request changed. Refresh and try again."));
    const { onRemoved } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Remove lead" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, remove permanently" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("The request changed. Refresh and try again."));
    expect(screen.getByRole("alert")).toHaveTextContent("The request changed.");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(onRemoved).not.toHaveBeenCalled();
  });
  it("does not offer removal for completed or paid jobs", () => {
    setup({ payment_status: "paid" });
    expect(screen.getByRole("button", { name: "Remove lead" })).toBeDisabled();
  });
});