import "../styles/skeleton.css";

type SkeletonGridProps = {
  cantidad?: number;
};

export default function SkeletonGrid({
  cantidad = 6,
}: SkeletonGridProps) {
  return (
    <div
      className="skeleton-grid"
      aria-label="Cargando contenido"
      aria-busy="true"
    >
      {Array.from({ length: cantidad }).map((_, index) => (
        <article className="skeleton-card" key={index}>
          <div className="skeleton skeleton-image" />

          <div className="skeleton-card-body">
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-line large" />
            <div className="skeleton skeleton-line medium" />
            <div className="skeleton skeleton-line small" />

            <div className="skeleton-actions">
              <div className="skeleton skeleton-button" />
              <div className="skeleton skeleton-button" />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}