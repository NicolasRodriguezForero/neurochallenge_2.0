import { createFileRoute, redirect } from "@tanstack/react-router";

// Dirección anterior: los enlaces viejos siguen funcionando
export const Route = createFileRoute("/challenges/")({
  beforeLoad: () => {
    throw redirect({ to: "/juegos", replace: true });
  },
});
