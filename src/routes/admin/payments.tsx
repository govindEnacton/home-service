import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminBookingDetails } from "../../admin-booking-details";
import { adminPaymentSearch } from "../../admin-pages";
import { AdminDetails, AdminEmpty, AdminFilters, AdminHeading, AdminList, AdminPagination, AdminStatus } from "../../admin-ui";
import { formatTime } from "../../request-list";
import { formatBookingAmount } from "../../storefront-catalog";
import { getAdminPayments } from "../../workspace.functions";

export const Route = createFileRoute("/admin/payments")({
  validateSearch: adminPaymentSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => getAdminPayments({ data: deps }),
  component: Payments,
});

const statuses = [["all", "All statuses"], ["exceptions", "Exceptions"], ["review", "Needs review"], ["pending", "Pending"], ["paid", "Paid"], ["refund_pending", "Refund pending"], ["refunded", "Refunded"]] as const;

function Payments() {
  const { rows, details, page, pages, total } = Route.useLoaderData();
  const { q, status = "all", booking } = Route.useSearch();
  const navigate = Route.useNavigate();
  return <>
    <AdminHeading title="Payments" description="Inspect Razorpay Test Mode transactions and find payments that need review." />
    <AdminFilters query={q} placeholder="Service, customer, or Razorpay reference" status={status} choices={statuses}
      onSearch={query => void navigate({ search: previous => ({ ...previous, q: query || undefined, page: undefined, booking: undefined }), resetScroll: false })}
      onStatus={value => void navigate({ search: previous => ({ ...previous, status: statuses.find(([key]) => key === value)?.[0], page: undefined, booking: undefined }), resetScroll: false })} />
    <AdminList>
      {rows.length ? <Table aria-label="Payments">
        <TableHeader><TableRow><TableHead>Service</TableHead><TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Order reference</TableHead><TableHead className="hidden lg:table-cell">Created</TableHead>
          <TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
        <TableBody>{rows.map(row => <TableRow key={row.id}>
          <TableCell className="wrap-anywhere"><p className="font-medium">{row.title}</p>
            <p className="text-xs text-muted-foreground">{row.customer} · {formatBookingAmount(row.amount)}</p></TableCell>
          <TableCell><AdminStatus value={row.status} kind="payment" /></TableCell>
          <TableCell className="hidden wrap-anywhere font-mono text-xs text-muted-foreground md:table-cell">{row.orderId ?? "—"}</TableCell>
          <TableCell className="hidden text-muted-foreground lg:table-cell">{formatTime(row.createdAt)}</TableCell>
          <TableCell className="text-right"><Button variant="outline" size="sm" className="min-h-9" asChild>
            <Link id={`admin-record-${row.id}`} from="/admin/payments" to="/admin/payments" search={previous => ({ ...previous, booking: row.id })} resetScroll={false}>View</Link>
          </Button></TableCell>
        </TableRow>)}</TableBody>
      </Table> : <AdminEmpty title="No payments found" description="Try another search or status filter." />}
      <AdminPagination label="Payment" page={page} pages={pages} total={total}
        onPage={next => void navigate({ search: previous => ({ ...previous, page: next, booking: undefined }), resetScroll: false })} />
    </AdminList>
    <AdminDetails id={booking} title={details?.title ?? "Payment details"} description="Razorpay Test Mode transaction"
      onDismiss={() => void navigate({ search: previous => ({ ...previous, booking: undefined }), resetScroll: false, replace: true })}>
      <AdminBookingDetails booking={details} view="payment" />
    </AdminDetails>
  </>;
}
