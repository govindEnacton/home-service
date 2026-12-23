import { sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { packageBookingStatus } from "./slot-booking.server";
import { adminApprovalSearch, adminBookingSearch, adminPaymentSearch, adminProviderProfileSearch, adminProviderSearch } from "./admin-pages";

const pageSize = 10;
const today = sql`date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'`;

function iso(timestamp: SQL) {
  return sql`to_json(${timestamp}) #>> '{}'`;
}

function contains(query: string | undefined, fields: SQL) {
  return query ? sql`and strpos(lower(${fields}), lower(${query})) > 0` : sql``;
}

async function pageOf<Row extends Record<string, unknown>>(records: SQL, sort: SQL, requestedPage = 1) {
  const [totalRow] = await db.execute<{ total: number }>(sql`select count(*)::int as total from (${records}) items`);
  const total = totalRow.total;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pages);
  const rows = await db.execute<Row>(sql`select * from (${records}) items order by ${sort} limit ${pageSize} offset ${(page - 1) * pageSize}`);
  return { rows: Array.from(rows), total, page, pages };
}

type ReviewRow = {
  id: string; providerId: string; serviceId: string | null; title: string; provider: string; email: string;
  phone: string | null; status: "pending" | "approved" | "rejected"; reviewedAt: string | null; reason: string | null; reviewer: string | null;
};

const reviewSources = {
  profiles: { table: sql`service_provider`, key: sql`r.user_id::text`, provider: sql`r.user_id`, serviceId: sql`null::uuid`,
    title: sql`u.name`, join: sql``, eligible: sql`true` },
  offerings: { table: sql`provider_service`, key: sql`r.provider_id::text || ':' || r.service_id::text`, provider: sql`r.provider_id`,
    serviceId: sql`r.service_id`, title: sql`s.name`, join: sql`join service s on s.id = r.service_id`, eligible: sql`(r.approval <> 'pending' or r.active)` },
  categories: { table: sql`category_suggestion`, key: sql`r.id::text`, provider: sql`r.provider_id`, serviceId: sql`null::uuid`,
    title: sql`r.name`, join: sql``, eligible: sql`true` },
};

export async function readAdminReviews(search: z.infer<typeof adminApprovalSearch>) {
  const source = reviewSources[search.queue ?? "profiles"];
  const status = search.status ?? "pending";
  const records = sql`select ${source.key} as id, ${source.provider} as "providerId", ${source.serviceId} as "serviceId",
      ${source.title} as title, u.name as provider, u.email, u.phone, r.approval::text as status,
      ${iso(sql`r.reviewed_at`)} as "reviewedAt", r.rejection_reason as reason, reviewer.name as reviewer
    from ${source.table} r join "user" u on u.id = ${source.provider}
    left join "user" reviewer on reviewer.id = r.reviewed_by ${source.join}`;
  const [list, [details]] = await Promise.all([
    pageOf<ReviewRow>(sql`${records} where ${source.eligible}
      ${status === "all" ? sql`` : sql`and r.approval = ${status}`}
      ${contains(search.q, sql`concat_ws(' ', ${source.title}, u.name, u.email, u.phone)`)}`, sql`title, id`, search.page),
    search.review ? db.execute<ReviewRow & { address: string | null; coverage: string[]; profileStatus: string }>(sql`
      select item.*, p.address, p.approval::text as "profileStatus",
        array(select a.postal_code from provider_service_area a where a.provider_id = p.user_id order by a.postal_code) as coverage
      from (${records} where ${source.key} = ${search.review}) item
      join service_provider p on p.user_id = item."providerId"`) : [],
  ]);
  return { ...list, details: details ?? null };
}

type BookingRow = {
  id: string; title: string; customer: string; provider: string | null; status: string; pin: string | null;
  visitAt: string | null; amount: number | null; payment: string | null; kind: "package" | "direct";
};

const bookingRows = sql`
  select slot_booking.id, package.name as title, customer.name as customer, provider.name as provider, r.provider_id as "providerId",
    ${packageBookingStatus} as status, slot_booking.postal_code as pin, ${iso(sql`slot_booking.starts_at`)} as "visitAt",
    coalesce(p.amount, slot_booking.quoted_amount) as amount, p.status::text as payment, 'package' as kind,
    slot_booking.response_deadline as sort_at, visit.confirmed_at is not null and visit.released_at is null
      and slot_booking.cancelled_at is null and slot_booking.starts_at >= ${today} and slot_booking.starts_at < ${today} + interval '1 day' as visit_today
  from slot_booking
  join service_package package on package.slug = slot_booking.package_slug
  join "user" customer on customer.id = slot_booking.customer_id
  left join service_request r on r.id = slot_booking.request_id
  left join "user" provider on provider.id = r.provider_id
  left join lateral (select v.confirmed_at, v.released_at, v.ended_at, v.started_at, v.hold_until from visit v
    where v.request_id = r.id order by v.released_at nulls first, v.hold_until desc limit 1) visit on true
  left join booking_payment p on p.booking_id = slot_booking.id
  union all
  select r.id, s.name, customer.name, provider.name, r.provider_id, r.status::text, r.postal_code, ${iso(sql`v.starts_at`)},
    null::integer, null::text, 'direct', r.created_at, v.confirmed_at is not null and v.released_at is null
      and v.starts_at >= ${today} and v.starts_at < ${today} + interval '1 day'
  from service_request r join service s on s.id = r.service_id
  join "user" customer on customer.id = r.customer_id join "user" provider on provider.id = r.provider_id
  left join lateral (select v.starts_at, v.confirmed_at, v.released_at from visit v where v.request_id = r.id
    order by v.released_at nulls first, v.hold_until desc limit 1) v on true
  where not exists (select 1 from slot_booking b where b.request_id = r.id)`;

export type BookingDetails = BookingRow & {
  address: string; endsAt: string | null; responseDeadline: string | null; acceptedAt: string | null; holdUntil: string | null;
  confirmedAt: string | null; releasedAt: string | null; startedAt: string | null; endedAt: string | null; closedAt: string | null;
  reason: string | null; orderId: string | null; paymentId: string | null; refundId: string | null;
};

async function readBookingDetails(id: string) {
  const [details] = await db.execute<BookingDetails>(sql`
    select b.*, coalesce(slot.address, r.address) as address, ${iso(sql`v.ends_at`)} as "endsAt",
      ${iso(sql`coalesce(slot.response_deadline, r.response_deadline)`)} as "responseDeadline",
      ${iso(sql`case when b.kind = 'package' then r.created_at else r.responded_at end`)} as "acceptedAt",
      ${iso(sql`v.hold_until`)} as "holdUntil", ${iso(sql`v.confirmed_at`)} as "confirmedAt", ${iso(sql`v.released_at`)} as "releasedAt",
      ${iso(sql`v.started_at`)} as "startedAt", ${iso(sql`coalesce(v.ended_at, r.completed_at)`)} as "endedAt",
      ${iso(sql`coalesce(slot.cancelled_at, r.closed_at)`)} as "closedAt", r.close_reason as reason,
      p.order_id as "orderId", p.payment_id as "paymentId", p.refund_id as "refundId"
    from (${bookingRows}) b
    left join slot_booking slot on b.kind = 'package' and b.id = slot.id
    left join service_request r on r.id = case when b.kind = 'package' then slot.request_id else b.id end
    left join lateral (select v.ends_at, v.hold_until, v.confirmed_at, v.released_at, v.started_at, v.ended_at
      from visit v where v.request_id = r.id order by v.released_at nulls first, v.hold_until desc limit 1) v on true
    left join booking_payment p on p.booking_id = slot.id
    where b.id = ${id}`);
  return details ?? null;
}

export async function readAdminBookings(search: z.infer<typeof adminBookingSearch>) {
  const active = sql`('pending', 'accepted', 'searching', 'awaiting_payment', 'confirmed', 'in_progress')`;
  const filters = {
    all: sql``,
    today: sql`and visit_today`,
    active: sql`and status in ${active}`,
    completed: sql`and status = 'completed'`,
    closed: sql`and status <> 'completed' and status not in ${active}`,
  };
  const [list, details] = await Promise.all([
    pageOf<BookingRow>(sql`select * from (${bookingRows}) b where true ${filters[search.status ?? "all"]}
      ${contains(search.q, sql`concat_ws(' ', id::text, title, customer, provider, pin)`)}`, sql`sort_at desc, id`, search.page),
    search.booking ? readBookingDetails(search.booking) : null,
  ]);
  return { ...list, details };
}

type PaymentRow = {
  id: string; title: string; customer: string; amount: number; status: string; orderId: string | null; createdAt: string;
};

export async function readAdminPayments(search: z.infer<typeof adminPaymentSearch>) {
  const status = search.status ?? "all";
  const filter = status === "all" ? sql`` : status === "pending" ? sql`and p.status in ('creating', 'pending')`
    : status === "exceptions" ? sql`and p.status in ('review', 'refund_pending')` : sql`and p.status = ${status}`;
  const [list, details] = await Promise.all([
    pageOf<PaymentRow>(sql`select p.booking_id as id, package.name as title, customer.name as customer, p.amount,
        p.status::text as status, p.order_id as "orderId", ${iso(sql`p.created_at`)} as "createdAt", p.created_at as sort_at
      from booking_payment p join slot_booking b on b.id = p.booking_id
      join service_package package on package.slug = b.package_slug join "user" customer on customer.id = b.customer_id
      where true ${filter} ${contains(search.q, sql`concat_ws(' ', p.booking_id::text, package.name, customer.name, p.order_id, p.payment_id, p.refund_id)`)}`,
    sql`sort_at desc, id`, search.page),
    search.booking ? readBookingDetails(search.booking) : null,
  ]);
  return { ...list, details: details?.payment ? details : null };
}

export async function readAdminOverview() {
  const [[summary], recent] = await Promise.all([
    db.execute<{ visitsToday: number; refundsPending: number; paymentsReview: number }>(sql`select
      (select count(*)::int from (${bookingRows}) b where visit_today) as "visitsToday",
      (select count(*)::int from booking_payment where status = 'refund_pending') as "refundsPending",
      (select count(*)::int from booking_payment where status = 'review') as "paymentsReview"`),
    db.execute<BookingRow>(sql`select * from (${bookingRows}) b order by sort_at desc, id limit 5`),
  ]);
  return { summary, recent: Array.from(recent) };
}

type ProviderCard = {
  id: string; name: string; email: string; phone: string | null; address: string | null; coverage: string[];
  offerings: string[]; approval: "pending" | "approved" | "rejected" | null; disabled: boolean; status: string;
};

const providerRows = sql`select u.id, u.name, u.email, u.phone, p.address, p.approval::text as approval,
    u.provider_disabled_at is not null as disabled,
    case when u.provider_disabled_at is not null then 'disabled' else coalesce(p.approval::text, 'onboarding') end as status,
    array(select a.postal_code from provider_service_area a where a.provider_id = u.id order by a.postal_code) as coverage,
    array(select s.name from provider_service ps join service s on s.id = ps.service_id where ps.provider_id = u.id order by s.name) as offerings
  from "user" u left join service_provider p on p.user_id = u.id where u.role = 'provider'`;

export function readAdminProviders(search: z.infer<typeof adminProviderSearch>) {
  const status = search.status ?? "all";
  return pageOf<ProviderCard>(sql`select * from (${providerRows}) p where true
    ${status === "all" ? sql`` : sql`and status = ${status}`}
    ${contains(search.q, sql`concat_ws(' ', name, email, phone, address, id::text, array_to_string(coverage, ' '), array_to_string(offerings, ' '))`)}`,
  sql`(approval = 'pending') desc nulls last, lower(name), id`, search.page);
}

type ProviderDetails = ProviderCard & {
  joinedAt: string; emailVerified: boolean; reviewedAt: string | null; reason: string | null; reviewer: string | null;
  currentVisits: number;
};

type Offering = {
  id: string; name: string; approval: "pending" | "approved" | "rejected"; active: boolean;
  disabled: boolean; reason: string | null;
};
type Suggestion = { id: string; name: string; approval: Offering["approval"]; reason: string | null };
type Availability = { startsAt: string; endsAt: string; status: string };
type Feedback = { id: string; title: string; rating: number; comment: string | null; createdAt: string };
type Activity = { title: string; who: string | null; at: string; reason: string | null };

export async function readAdminProvider(id: string, search: z.infer<typeof adminProviderProfileSearch>) {
  const [provider] = await db.execute<ProviderDetails>(sql`select b.*, u.email_verified as "emailVerified",
      ${iso(sql`u.created_at at time zone 'UTC'`)} as "joinedAt", ${iso(sql`p.reviewed_at`)} as "reviewedAt",
      p.rejection_reason as reason, reviewer.name as reviewer,
      (select count(*)::int from visit v where v.provider_id = b.id and v.confirmed_at is not null
        and v.ended_at is null and v.released_at is null) as "currentVisits"
    from (${providerRows} and u.id = ${id}) b join "user" u on u.id = b.id
    left join service_provider p on p.user_id = b.id left join "user" reviewer on reviewer.id = p.reviewed_by`);
  if (!provider) return null;

  switch (search.tab) {
    case "services": {
      const [offerings, suggestions] = await Promise.all([
        db.execute<Offering>(sql`select s.id, s.name, ps.approval::text as approval, ps.active,
            ps.disabled_by_admin_at is not null as disabled, ps.rejection_reason as reason
          from provider_service ps join service s on s.id = ps.service_id where ps.provider_id = ${id} order by s.name`),
        db.execute<Suggestion>(sql`select id, name, approval::text as approval, rejection_reason as reason
          from category_suggestion where provider_id = ${id} order by name, id`),
      ]);
      return { provider, tab: "services" as const, offerings: Array.from(offerings), suggestions: Array.from(suggestions) };
    }
    case "bookings":
      return { provider, tab: "bookings" as const, ...await pageOf<BookingRow>(sql`
        select * from (${bookingRows}) b where "providerId" = ${id}`, sql`sort_at desc, id`, search.page) };
    case "availability":
      return { provider, tab: "availability" as const, ...await pageOf<Availability>(sql`
        select ${iso(sql`a.starts_at`)} as "startsAt", ${iso(sql`a.ends_at`)} as "endsAt",
          case when exists (select 1 from visit v where v.provider_id = a.provider_id and v.starts_at = a.starts_at and v.released_at is null
            and (v.confirmed_at is not null or v.hold_until > now())) then 'Reserved' else a.status::text end as status
        from provider_availability a where a.provider_id = ${id} and a.ends_at > now()`, sql`"startsAt", "endsAt"`, search.page) };
    case "feedback":
      return { provider, tab: "feedback" as const, ...await pageOf<Feedback>(sql`
        select f.request_id as id, coalesce(p.name, s.name) as title, f.rating, f.comment, ${iso(sql`f.created_at`)} as "createdAt"
        from service_feedback f join service_request r on r.id = f.request_id join service s on s.id = r.service_id
        left join slot_booking b on b.request_id = r.id left join service_package p on p.slug = b.package_slug
        where r.provider_id = ${id}`, sql`"createdAt" desc, id`, search.page) };
    case "activity":
      return { provider, tab: "activity" as const, ...await pageOf<Activity>(sql`
        select coalesce(e.service_name, 'Provider account') || case when e.enabled then ' enabled' else ' disabled' end as title,
          a.name as who, ${iso(sql`e.created_at`)} as at, null::text as reason
        from provider_access_event e join "user" a on a.id = e.admin_id where e.provider_id = ${id}
        union all select 'Profile ' || p.approval::text, a.name, ${iso(sql`p.reviewed_at`)}, p.rejection_reason
        from service_provider p left join "user" a on a.id = p.reviewed_by where p.user_id = ${id} and p.reviewed_at is not null
        union all select s.name || ' offering ' || p.approval::text, a.name, ${iso(sql`p.reviewed_at`)}, p.rejection_reason
        from provider_service p join service s on s.id = p.service_id left join "user" a on a.id = p.reviewed_by
        where p.provider_id = ${id} and p.reviewed_at is not null
        union all select c.name || ' suggestion ' || c.approval::text, a.name, ${iso(sql`c.reviewed_at`)}, c.rejection_reason
        from category_suggestion c left join "user" a on a.id = c.reviewed_by where c.provider_id = ${id} and c.reviewed_at is not null
        union all select 'Provider registered', null, ${iso(sql`u.created_at at time zone 'UTC'`)}, null from "user" u where u.id = ${id}`,
      sql`at desc, title`, search.page) };
    default:
      return { provider, tab: "overview" as const };
  }
}
