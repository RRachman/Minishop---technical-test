import { useState } from 'react';
import { PRODUCT_PLACEHOLDER_SVG } from '../../data/placeholders';

interface ProductImageProps {
  src: string | null;
  alt: string;
  className?: string;
  aspectRatio?: '4/3' | 'square';
}

export function ProductImage({
  src,
  alt,
  className = '',
  aspectRatio = '4/3',
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolvedSrc = src && failedSrc !== src ? src : PRODUCT_PLACEHOLDER_SVG;

  const wrapperClass =
    aspectRatio === 'square'
      ? 'product-image-frame is-square'
      : 'product-image-frame is-4-3';

  return (
    <div className={wrapperClass}>
      <img
        src={resolvedSrc}
        alt={alt}
        className={`product-image-img ${className}`.trim()}
        loading="lazy"
        decoding="async"
        onError={() => {
          if (src) setFailedSrc(src);
        }}
      />
    </div>
  );
}
