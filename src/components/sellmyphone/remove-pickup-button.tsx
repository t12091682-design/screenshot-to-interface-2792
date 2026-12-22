import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteFakePickup } from "@/lib/staff.functions";
import { canDeleteFakePickup } from "@/lib/staff-rules";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

type RemovablePickup = Parameters<typeof canDeleteFakePickup>[0] & {
  id: string;
  name: string;
  request_reference: string;
};

export function RemovePickupButton({ pickup, events = [], onRemoved }: {
  pickup: RemovablePickup;
  events?: readonly { event_type: string }[];
  onRemoved?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const remove = useServerFn(deleteFakePickup);
  const mutation = useMutation({
    mutationFn: (input: { data: { pickupId: string } }) => remove(input),
    throwOnError: false,
    onError: (error) => toast.error(error.message),
    onSuccess: async (result) => {
      setOpen(false);
      onRemoved?.();
      queryClient.removeQueries({ queryKey: ["admin-pickup", pickup.id] });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["vendor-dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["vendor-pickup", pickup.id] }),
      ]);
      if (result.photoCleanupPending) toast.warning("Lead permanently removed. Some private photos still need cleanup.");
      else toast.success("Lead permanently removed. Saved customer contacts are retained.");
    },
  });
  const eligible = canDeleteFakePickup(pickup, events);
  return (
    <AlertDialog open={open} onOpenChange={(value) => {
      if (!mutation.isPending) {
        mutation.reset();
        setOpen(value);
      }
    }}>
      <AlertDialogTrigger asChild>
        <Button size="sm" variant="destructive" disabled={!eligible || mutation.isPending}
          title={!eligible ? "Completed jobs and financial records are protected." : undefined}>
          <Trash2 /> Remove lead
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Permanently remove this lead?</AlertDialogTitle>
          <AlertDialogDescription>
            Remove {pickup.request_reference} for {pickup.name}? Choosing Yes permanently deletes this pickup, its inspection records, activity history and private photos. It stays removed after refreshing or signing in again. This cannot be undone. Saved customer contacts and other pickups are retained.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {mutation.error && <p role="alert" className="staff-form-error">{mutation.error.message}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>No, keep lead</AlertDialogCancel>
          <Button variant="destructive" disabled={mutation.isPending} onClick={() => {
            mutation.mutate({ data: { pickupId: pickup.id } });
          }}>{mutation.isPending ? "Removing…" : "Yes, remove permanently"}</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}