import "./Styles.css";

interface SkeletonProps {
  largura?: string;
  altura?: string;
  radius?: string;
  className?: string;
}

// Placeholder de carregamento (shimmer).
export function Skeleton({ largura = "100%", altura = "16px", radius = "6px", className = "" }: SkeletonProps) {
  return (
    <span
      className={`skeleton ${className}`}
      style={{ width: largura, height: altura, borderRadius: radius }}
    />
  );
}

// Lista de cartões-esqueleto, útil enquanto listagens carregam.
export function SkeletonCards({ quantidade = 3 }: { quantidade?: number }) {
  return (
    <div className="skeleton-cards">
      {Array.from({ length: quantidade }).map((_, i) => (
        <div key={i} className="skeleton-card">
          <Skeleton largura="48px" altura="48px" radius="50%" />
          <div className="skeleton-card-corpo">
            <Skeleton largura="60%" altura="14px" />
            <Skeleton largura="40%" altura="12px" />
          </div>
        </div>
      ))}
    </div>
  );
}
