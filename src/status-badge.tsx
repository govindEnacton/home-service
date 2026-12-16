import { Badge } from "@/components/ui/badge";

const tones = {
  Pending: "warning", Held: "warning", "Proposed visit": "warning", "In Progress": "warning",
  Approved: "success", Accepted: "success", Available: "success", Booked: "success", "Confirmed visit": "success", Completed: "success",
  Unavailable: "secondary", Past: "secondary", "Overlaps custom slot": "secondary",
  Rejected: "negative", Declined: "negative", Cancelled: "negative", Expired: "negative", "Ended Early": "negative",
} as const;

export function StatusBadge({ status }: { status: keyof typeof tones }) {
  return <Badge variant={tones[status]}>{status}</Badge>;
}
