/** Bloque base de skeleton loading: placeholder gris que "respira" mientras se carga la
 * data real, para no mostrar textos vacíos ("Todavía no hay...") ni layouts en blanco
 * antes de que el store termine de cargar. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-surface-container-highest ${className}`} />;
}

/** Variante circular, para los lugares donde iría un escudo de equipo o avatar. */
export function SkeletonCircle({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`shrink-0 animate-pulse rounded-full bg-surface-container-highest ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
