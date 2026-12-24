import { createFileRoute, redirect } from "@tanstack/react-router";

// Dirección anterior: los enlaces viejos siguen funcionando
export const Route = createFileRoute("/challenges/reaction-time")({
  beforeLoad: () => {
    throw redirect({ to: "/juegos/$slug", params: { slug: "reaccion" }, replace: true });
  },
});
