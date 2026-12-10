export function ProductCardSkeleton() {
  return (
    <div className="reveal-card skeleton-card" aria-hidden="true">
      <div className="reveal-card-top">
        <div className="skeleton-line skeleton-w-25" />
        <div className="skeleton-line skeleton-w-20" />
      </div>
      <div className="skeleton-line skeleton-w-75" />
      <div className="reveal-stage skeleton-block" />
      <div className="reveal-info-bar">
        <div className="skeleton-line skeleton-w-35" />
      </div>
      <div className="reveal-actions">
        <div className="skeleton-pill-btn" />
        <div className="skeleton-pill-btn" />
      </div>
      <div className="skeleton-line skeleton-w-25" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <section className="product-grid" aria-label="Memuat produk">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </section>
  );
}

export function TableRowSkeleton({ columns = 5 }: { columns?: number }) {
  return (
    <tr aria-hidden="true">
      {Array.from({ length: columns }).map((_, colIdx) => (
        <td key={colIdx}>
          <div className="skeleton-line skeleton-w-75" />
        </td>
      ))}
    </tr>
  );
}

export function TableSkeleton({
  rows = 5,
  columns = 5,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div className="table-wrap" aria-label="Memuat data tabel">
      <table className="data-table">
        <thead>
          <tr>
            {Array.from({ length: columns }).map((_, colIdx) => (
              <th key={colIdx}>
                <div className="skeleton-line skeleton-w-60" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, rowIdx) => (
            <TableRowSkeleton key={rowIdx} columns={columns} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
