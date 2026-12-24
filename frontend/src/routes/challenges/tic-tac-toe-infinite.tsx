import { createFileRoute, redirect } from "@tanstack/react-router";

// Dirección anterior: los enlaces viejos siguen funcionando
export const Route = createFileRoute("/challenges/tic-tac-toe-infinite")({
  beforeLoad: () => {
    throw redirect({ to: "/juegos/$slug", params: { slug: "triqui-infinito" }, replace: true });
  },
});
