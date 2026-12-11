import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return <main className="p-6"><h1 className="text-2xl font-semibold">Home Service</h1></main>;
}
