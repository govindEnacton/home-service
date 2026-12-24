import { MessageSquare, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatTime } from "./request-list";

type ServiceReview = {
  id: string;
  title: string;
  customerName: string;
  createdAt: Date | string;
  rating: number | null;
  comment: string | null;
};

export function ServiceFeedbackList({ reviews, emptyTitle }: { reviews: ServiceReview[]; emptyTitle: string }) {
  if (!reviews.length) return <Card>
    <CardContent className="grid justify-items-center gap-2 py-6 text-center">
      <MessageSquare className="mb-1 size-5 text-muted-foreground" aria-hidden="true" />
      <h2 className="font-semibold">{emptyTitle}</h2>
      <p className="max-w-xs text-sm text-muted-foreground">Ratings and comments will appear here after customers review a completed service.</p>
    </CardContent>
  </Card>;

  return <ul aria-label="Customer feedback" className="grid gap-3 lg:grid-cols-2">
    {reviews.map(({ id, title, customerName, createdAt, rating, comment }) => <li key={id} className="min-w-0">
      <Card className="h-full">
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <div className="min-w-0">
              <h2 className="wrap-anywhere font-semibold">{title}</h2>
              <p className="mt-0.5 wrap-anywhere text-sm text-muted-foreground">{customerName.trim() || "Customer"}</p>
            </div>
            {rating !== null && <div className="flex items-center gap-2 rounded-md bg-muted px-2 py-1.5">
              <span className="flex gap-0.5" aria-hidden="true">
                {[1, 2, 3, 4, 5].map(star => <Star key={star} data-filled={star <= rating}
                  className="size-3.5 text-muted-foreground data-[filled=true]:fill-current data-[filled=true]:text-foreground" />)}
              </span>
              <span className="text-xs font-medium tabular-nums">{rating} / 5</span>
            </div>}
          </div>
          {comment && <p className="wrap-anywhere whitespace-pre-wrap border-t pt-3 text-sm leading-relaxed">{comment}</p>}
          <time className="block text-xs text-muted-foreground" dateTime={new Date(createdAt).toISOString()}>{formatTime(createdAt)}</time>
        </CardContent>
      </Card>
    </li>)}
  </ul>;
}
