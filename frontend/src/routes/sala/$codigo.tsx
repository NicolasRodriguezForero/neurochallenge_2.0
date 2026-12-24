import { createFileRoute } from "@tanstack/react-router";
import { Sala } from "@/modos/sala/Sala";

export const Route = createFileRoute("/sala/$codigo")({
  validateSearch: (s: Record<string, unknown>): { pantalla?: number } => (s.pantalla ? { pantalla: 1 } : {}),
  component: Pagina,
});

function Pagina() {
  const { codigo } = Route.useParams();
  const { pantalla } = Route.useSearch();
  return <Sala key={codigo} codigo={codigo.toUpperCase()} pantalla={!!pantalla} />;
}
