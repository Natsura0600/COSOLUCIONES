import { missingAuthEnv } from '@/lib/env';
import { allowLogin, ipFrom } from '@/lib/ratelimit';
import { isAdminRequest, SESSION_MAX_AGE, samePassword, sessionCookie, signSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const json = (body: unknown, init?: ResponseInit) => Response.json(body, init);

/** ¿Hay una sesión válida? Nunca falla: sin sesión devuelve ok:false. */
export function GET(req: Request) {
  return json({ ok: isAdminRequest(req) });
}

/** Iniciar sesión */
export async function POST(req: Request) {
  // Sin detalles de la configuración en la respuesta: quedan solo en los logs del servidor
  const missing = missingAuthEnv();
  if (missing.length) {
    console.error('auth: faltan variables de entorno', missing);
    return json({ error: 'config' }, { status: 500 });
  }
  if (!allowLogin(ipFrom(req.headers))) {
    return json({ ok: false, error: 'Demasiados intentos. Probá de nuevo en 15 minutos.' }, { status: 429 });
  }

  const body: unknown = await req.json().catch(() => ({}));
  const password =
    typeof body === 'object' && body !== null && 'password' in body && typeof body.password === 'string'
      ? body.password.trim()
      : '';

  if (!password || !samePassword(password)) {
    await new Promise((r) => setTimeout(r, 800)); // frena los intentos al azar
    return json({ ok: false }, { status: 401 });
  }
  return json({ ok: true }, { headers: { 'Set-Cookie': sessionCookie(signSession(), SESSION_MAX_AGE) } });
}

/** Cerrar sesión */
export function DELETE() {
  return json({ ok: true }, { headers: { 'Set-Cookie': sessionCookie('', 0) } });
}
