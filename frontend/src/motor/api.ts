import { t, type Texto } from "./idioma";

export class ErrorApi extends Error {
  constructor(public codigo: string) {
    super(codigo);
  }
}

const MENSAJES: Record<string, Texto> = {
  sin_conexion: { es: "No hay conexión con el servidor. Intenta de nuevo en un momento.", en: "Can't reach the server. Try again in a moment." },
  correo_en_uso: { es: "Ya hay una cuenta con ese correo. Inicia sesión o recupera la contraseña.", en: "There is already an account with that email. Log in or reset your password." },
  nombre_en_uso: { es: "Ese nombre ya está tomado. Prueba con otro.", en: "That name is taken. Try another one." },
  credenciales_invalidas: { es: "El correo o la contraseña no coinciden.", en: "The email or password doesn't match." },
  demasiados_intentos: { es: "Demasiados intentos. Espera unos minutos.", en: "Too many attempts. Wait a few minutes." },
  datos_no_validos: { es: "Revisa los datos: hay algo que no es válido.", en: "Check the form: something isn't valid." },
  enlace_vencido: { es: "Este enlace ya venció o ya se usó. Pide uno nuevo.", en: "This link has expired or was already used. Request a new one." },
  nombre_no_coincide: { es: "El nombre no coincide con el de tu cuenta.", en: "The name doesn't match your account." },
  perfil_no_existe: { es: "No existe ese perfil, o es privado.", en: "That profile doesn't exist, or it's private." },
  reto_no_existe: { es: "Este reto no existe.", en: "This challenge doesn't exist." },
  sala_no_existe: { es: "No hay una sala con ese código.", en: "There is no room with that code." },
  sala_llena: { es: "La sala está llena.", en: "The room is full." },
  partida_en_curso: { es: "La partida ya empezó. Espera a que termine.", en: "The game already started. Wait for it to end." },
  cuenta_suspendida: { es: "Esta cuenta está suspendida.", en: "This account is suspended." },
  cuenta_protegida: { es: "Las cuentas de administración no se cambian desde aquí.", en: "Administrator accounts can't be changed here." },
  cuenta_no_existe: { es: "Esa cuenta ya no existe.", en: "That account no longer exists." },
  sin_permiso: { es: "Tu cuenta no tiene permiso para esto.", en: "Your account doesn't have permission for this." },
  sin_sesion: { es: "Inicia sesión para continuar.", en: "Log in to continue." },
};

export const mensajeDe = (error: unknown) => {
  const codigo = error instanceof ErrorApi ? error.codigo : "sin_conexion";
  return t(MENSAJES[codigo] ?? { es: "Algo falló. Intenta de nuevo.", en: "Something failed. Try again." });
};

export async function pedir<T>(ruta: string, metodo = "GET", cuerpo?: unknown): Promise<T> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: cuerpo === undefined ? undefined : { "Content-Type": "application/json" },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorApi("sin_conexion");
  }
  if (respuesta.status === 204) return undefined as T;
  // Si /api no está conectada, el sitio responde su propio HTML con código 200
  if (!respuesta.headers.get("content-type")?.includes("json"))
    throw new ErrorApi("sin_conexion");
  const datos = await respuesta.json();
  if (!respuesta.ok)
    throw new ErrorApi(typeof datos.detail === "string" ? datos.detail : "datos_no_validos");
  return datos as T;
}
