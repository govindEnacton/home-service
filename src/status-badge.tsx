import { Badge } from "@/components/ui/badge";

const tones = {
  Pending: "warning", Reserved: "warning", "Proposed visit": "warning", "In Progress": "warning", Started: "warning",
  Approved: "success", Accepted: "success", Available: "success", "Confirmed visit": "success", Completed: "success",
  Rejected: "negative", Declined: "negative", Cancelled: "negative", Expired: "negative", "Ended Early": "negative",
} as const;

export function StatusBadge({ status }: { status: keyof typeof tones }) {
  return <Badge variant={tones[status]}>{status}</Badge>;
}
