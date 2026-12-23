import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminReviewActions } from "../../admin-provider-actions";
import { adminApprovalSearch, approvalLabels, approvalQueues } from "../../admin-pages";
import { AdminDetails, AdminEmpty, AdminFilters, AdminHeading, AdminList, AdminPagination, AdminStatus } from "../../admin-ui";
import { formatTime } from "../../request-list";
import { getAdminReviews } from "../../workspace.functions";

export const Route = createFileRoute("/admin/approvals")({
  validateSearch: adminApprovalSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => getAdminReviews({ data: deps }),
  component: Approvals,
});

const adminRoute = getRouteApi("/admin");
const statuses = [["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["all", "All statuses"]] as const;

function Approvals() {
  const { admin: { queues } } = adminRoute.useRouteContext();
  const { rows, details, page, pages, total } = Route.useLoaderData();
  const { queue = "profiles", status = "pending", q, review } = Route.useSearch();
  const navigate = Route.useNavigate();
  const dismiss = () => navigate({ search: previous => ({ ...previous, review: undefined }), resetScroll: false, replace: true });
  return <>
    <AdminHeading title="Approvals" description="Review provider profiles, offerings, and suggested categories." />
    <nav aria-label="Approval queues" className="flex flex-wrap gap-2">
      {approvalQueues.map(item => <Button asChild key={item} variant={item === queue ? "default" : "outline"} className="min-h-10">
        <Link to="/admin/approvals" search={{ queue: item }} aria-current={queue === item ? "page" : undefined}>
          {approvalLabels[item]}{queues[item] > 0 && <Badge variant="secondary" className="tabular-nums">{queues[item]}</Badge>}
        </Link>
      </Button>)}
    </nav>
    <AdminFilters query={q} placeholder="Search approvals" status={status} choices={statuses}
      onSearch={query => void navigate({ search: previous => ({ ...previous, q: query || undefined, page: undefined, review: undefined }), resetScroll: false })}
      onStatus={value => { const selected = statuses.find(([key]) => key === value)?.[0];
        void navigate({ search: previous => ({ ...previous, status: selected, page: undefined, review: undefined }), resetScroll: false }); }} />
    <section id={queue} aria-label={approvalLabels[queue]} className="min-w-0">
      <AdminList>
        {rows.length > 0 ? <Table aria-label={approvalLabels[queue]}>
          <TableHeader><TableRow><TableHead>{queue === "profiles" ? "Provider" : queue === "offerings" ? "Offering" : "Suggested category"}</TableHead>
            <TableHead className="hidden md:table-cell">{queue === "profiles" ? "Email" : "Provider"}</TableHead><TableHead>Status</TableHead>
            <TableHead className="hidden sm:table-cell">Reviewed</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
          <TableBody>{rows.map(row => <TableRow key={row.id}>
            <TableCell className="min-w-0 wrap-anywhere font-medium">{row.title || "Unnamed provider"}</TableCell>
            <TableCell className="hidden wrap-anywhere text-muted-foreground md:table-cell">{queue === "profiles" ? row.email : row.provider}</TableCell>
            <TableCell><AdminStatus value={row.status} kind="approval" /></TableCell>
            <TableCell className="hidden text-muted-foreground sm:table-cell">{row.reviewedAt ? formatTime(row.reviewedAt) : "—"}</TableCell>
            <TableCell><div className="flex flex-wrap items-start justify-end gap-2">
              <Button variant="outline" asChild size="sm" className="min-h-9">
                {queue === "profiles"
                  ? <Link to="/admin/providers/$providerId" params={{ providerId: row.providerId }}>View profile</Link>
                  : <Link id={`admin-record-${row.id}`} from="/admin/approvals" to="/admin/approvals"
                      search={previous => ({ ...previous, review: row.id })} resetScroll={false}>View</Link>}
              </Button>
              {row.status === "pending" && <AdminReviewActions title={row.title}
                target={queue === "categories" ? { categoryId: row.id } : { providerId: row.providerId, serviceId: row.serviceId ?? undefined }} />}
            </div></TableCell>
          </TableRow>)}</TableBody>
        </Table> : <AdminEmpty title="No approvals found" description={q ? "Try another search or status filter." : "Items matching this status will appear here."} />}
        <AdminPagination label="Approval" page={page} pages={pages} total={total}
          onPage={next => void navigate({ search: previous => ({ ...previous, page: next, review: undefined }), resetScroll: false })} />
      </AdminList>
    </section>
    <AdminDetails id={review} title={details?.title || "Review details"} description={approvalLabels[queue]} onDismiss={() => void dismiss()}>
      {details ? <>
        <AdminStatus value={details.status} kind="approval" />
        <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Provider</dt><dd className="wrap-anywhere">{details.provider || "Unnamed provider"}</dd>
          <dt className="text-muted-foreground">Email</dt><dd className="wrap-anywhere">{details.email}</dd>
          {details.phone && <><dt className="text-muted-foreground">Phone</dt><dd>{details.phone}</dd></>}
          <dt className="text-muted-foreground">Profile status</dt><dd><AdminStatus value={details.profileStatus} kind="approval" /></dd>
          {details.address && <><dt className="text-muted-foreground">Address</dt><dd className="wrap-anywhere">{details.address}</dd></>}
          <dt className="text-muted-foreground">Service PINs</dt><dd className="break-words">{details.coverage.join(", ") || "—"}</dd>
          {details.reviewedAt && <><dt className="text-muted-foreground">Reviewed</dt><dd>{formatTime(details.reviewedAt)}{details.reviewer && ` · ${details.reviewer}`}</dd></>}
          {details.reason && <><dt className="text-muted-foreground">Reason</dt><dd className="wrap-anywhere whitespace-pre-wrap">{details.reason}</dd></>}
        </dl>
        <Button variant="outline" asChild className="w-fit"><Link to="/admin/providers/$providerId"
          params={{ providerId: details.providerId }}>View provider profile</Link></Button>
      </> : <AdminEmpty title="Review unavailable" description="Return to the queue to choose another record." />}
    </AdminDetails>
  </>;
}
