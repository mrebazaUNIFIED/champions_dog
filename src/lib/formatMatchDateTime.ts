/** `scheduledAt` se guarda tal cual lo entrega un input `datetime-local` (hora local, sin
 * zona horaria), así que `new Date(...)` ya lo interpreta correctamente como hora local. */
export function formatMatchDateTime(value?: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  const weekday = d.toLocaleDateString('es-AR', { weekday: 'short' });
  const date = d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
  const time = d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  return `${weekday}, ${date} · ${time}`;
}
