CREATE TABLE "service_package" (
	"slug" text PRIMARY KEY NOT NULL,
	"service_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"minutes" integer NOT NULL,
	CONSTRAINT "service_package_positive_minutes" CHECK ("service_package"."minutes" > 0)
);
--> statement-breakpoint
ALTER TABLE "service_package" ADD CONSTRAINT "service_package_service_id_service_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."service"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "service_package_service_id_index" ON "service_package" USING btree ("service_id");
--> statement-breakpoint
INSERT INTO "service" ("name") VALUES ('Appliance Repair') ON CONFLICT ("name") DO NOTHING;
--> statement-breakpoint
INSERT INTO "service_package" ("slug", "service_id", "name", "description", "minutes")
SELECT package.slug, service.id, package.name, package.description, package.minutes
FROM (VALUES
  ('bathroom-cleaning', 'Cleaning', 'Bathroom cleaning', 'Clean the floor, sink, toilet, mirror, and accessible surfaces in one bathroom.', 60),
  ('kitchen-surface-cleaning', 'Cleaning', 'Kitchen surface cleaning', 'Wipe accessible counters, cabinet exteriors, sink, and backsplash in one kitchen.', 60),
  ('sofa-cleaning', 'Cleaning', 'Sofa cleaning', 'Vacuum and clean the accessible upholstery of one fabric sofa after a fabric suitability check.', 60),
  ('tap-repair', 'Plumbing', 'Tap repair', 'Inspect and repair one existing tap where the issue can be resolved with the fittings already in place.', 45),
  ('plumbing-inspection', 'Plumbing', 'Plumbing inspection', 'Identify the source of a leak or fixture problem and explain the findings. This visit covers diagnosis only.', 30),
  ('cabinet-hinge-repair', 'Carpentry', 'Cabinet hinge adjustment', 'Adjust and align the existing hinges on one cabinet door.', 45),
  ('carpentry-inspection', 'Carpentry', 'Carpentry inspection', 'Assess one door, cabinet, or furniture issue and explain the findings. This visit covers diagnosis only.', 30),
  ('refrigerator-repair', 'Appliance Repair', 'Refrigerator repair', 'Inspect a refrigerator with a cooling, noise, or leakage issue and explain the repair options. Parts are excluded.', 45)
) AS package(slug, category, name, description, minutes)
JOIN "service" ON service.name = package.category
ON CONFLICT ("slug") DO NOTHING;
