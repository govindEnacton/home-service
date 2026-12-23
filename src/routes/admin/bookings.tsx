import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminBookingDetails } from "../../admin-booking-details";
import { adminBookingSearch } from "../../admin-pages";
import { AdminDetails, AdminEmpty, AdminFilters, AdminHeading, AdminList, AdminPagination, AdminStatus } from "../../admin-ui";
import { formatTime } from "../../request-list";
import { getAdminBookings } from "../../workspace.functions";

export const Route = createFileRoute("/admin/bookings")({
  validateSearch: adminBookingSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => getAdminBookings({ data: deps }),
  component: Bookings,
});

const statuses = [["all", "All statuses"], ["today", "Today's visits"], ["active", "Active"], ["completed", "Completed"], ["closed", "Closed"]] as const;

function Bookings() {
  const { rows, details, page, pages, total } = Route.useLoaderData();
  const { q, status = "all", booking } = Route.useSearch();
  const navigate = Route.useNavigate();
  return <>
    <AdminHeading title="Bookings" description="Look up requests, see who was assigned, and follow each visit from acceptance to completion." />
    <AdminFilters query={q} placeholder="Service, person, PIN, or booking ID" status={status} choices={statuses}
      onSearch={query => void navigate({ search: previous => ({ ...previous, q: query || undefined, page: undefined, booking: undefined }), resetScroll: false })}
      onStatus={value => void navigate({ search: previous => ({ ...previous, status: statuses.find(([key]) => key === value)?.[0], page: undefined, booking: undefined }), resetScroll: false })} />
    <AdminList>
      {rows.length ? <Table aria-label="Bookings">
        <TableHeader><TableRow><TableHead>Service</TableHead><TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Provider</TableHead><TableHead className="hidden lg:table-cell">Visit</TableHead>
          <TableHead className="hidden lg:table-cell">Payment</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
        <TableBody>{rows.map(row => <TableRow key={row.id}>
          <TableCell className="wrap-anywhere"><p className="font-medium">{row.title}</p><p className="text-xs text-muted-foreground">{row.customer}{row.pin && ` · ${row.pin}`}</p></TableCell>
          <TableCell><AdminStatus value={row.status} kind="booking" /></TableCell>
          <TableCell className="hidden wrap-anywhere text-muted-foreground md:table-cell">{row.provider ?? "Unassigned"}</TableCell>
          <TableCell className="hidden text-muted-foreground lg:table-cell">{row.visitAt ? formatTime(row.visitAt) : "—"}</TableCell>
          <TableCell className="hidden lg:table-cell"><AdminStatus value={row.payment} kind="payment" /></TableCell>
          <TableCell className="text-right"><Button variant="outline" size="sm" className="min-h-9" asChild>
            <Link id={`admin-record-${row.id}`} from="/admin/bookings" to="/admin/bookings" search={previous => ({ ...previous, booking: row.id })} resetScroll={false}>View</Link>
          </Button></TableCell>
        </TableRow>)}</TableBody>
      </Table> : <AdminEmpty title="No bookings found" description="Try another search or status filter." />}
      <AdminPagination label="Booking" page={page} pages={pages} total={total}
        onPage={next => void navigate({ search: previous => ({ ...previous, page: next, booking: undefined }), resetScroll: false })} />
    </AdminList>
    <AdminDetails id={booking} title={details?.title ?? "Booking details"} description="Visit and booking details"
      onDismiss={() => void navigate({ search: previous => ({ ...previous, booking: undefined }), resetScroll: false, replace: true })}>
      <AdminBookingDetails booking={details} view="booking" />
    </AdminDetails>
  </>;
}
