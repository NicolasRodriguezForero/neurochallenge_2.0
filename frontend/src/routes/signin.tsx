import { createFileRoute, redirect } from "@tanstack/react-router";

// Dirección anterior: los enlaces viejos siguen funcionando
export const Route = createFileRoute("/signin")({
  beforeLoad: () => {
    throw redirect({ to: "/cuenta", replace: true });
  },
});
