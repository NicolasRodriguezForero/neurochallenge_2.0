import { createFileRoute, redirect } from "@tanstack/react-router";

// Dirección anterior: los enlaces viejos siguen funcionando
export const Route = createFileRoute("/challenges/tic-tac-toe")({
  beforeLoad: () => {
    throw redirect({ to: "/juegos/$slug", params: { slug: "triqui" }, replace: true });
  },
});
