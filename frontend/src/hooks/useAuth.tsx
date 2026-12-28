import { useSyncExternalStore } from "react";
import { pedir } from "@/motor/api";
import { olvidarSubidas, sincronizar } from "@/progreso/partidas";

export interface User {
  id: string;
  username: string;
  email: string;
  created_at: string;
  is_superuser: boolean;
  perfil_publico: boolean;
}

/* La sesión vive en una cookie que esta página no puede leer: aquí solo se
 * guarda quién es la persona. */
let estado: { user: User | null; isLoading: boolean } = { user: null, isLoading: true };
const oyentes = new Set<() => void>();

function fijar(user: User | null) {
  estado = { user, isLoading: false };
  oyentes.forEach((avisar) => avisar());
}

function entrar(user: User) {
  fijar(user);
  sincronizar().catch(() => undefined); // se reintenta en la próxima visita
}

export const cargarSesion = () =>
  pedir<User | null>("/users/sesion")
    .then((user) => (user ? entrar(user) : fijar(null)))
    .catch(() => fijar(null));

export const login = async (datos: { email: string; password: string }) =>
  entrar(await pedir<User>("/users/login", "POST", datos));

export const registrar = async (datos: { username: string; email: string; password: string }) =>
  entrar(await pedir<User>("/users/register", "POST", datos));

export const cambiarContrasena = async (datos: { token: string; password: string }) =>
  entrar(await pedir<User>("/users/recuperar/confirmar", "POST", datos));

export const cambiarCuenta = async (datos: Partial<Pick<User, "username" | "perfil_publico">>) =>
  fijar(await pedir<User>("/users/me", "PATCH", datos));

export async function logout() {
  await pedir("/users/logout", "POST");
  olvidarSubidas();
  fijar(null);
}

export async function borrarCuenta(username: string) {
  await pedir("/users/me/borrar", "POST", { username });
  olvidarSubidas();
  fijar(null);
}

export default function useAuth() {
  const actual = useSyncExternalStore(
    (avisar) => {
      oyentes.add(avisar);
      return () => oyentes.delete(avisar);
    },
    () => estado,
    () => estado
  );
  return { ...actual, isAuthenticated: !!actual.user };
}
