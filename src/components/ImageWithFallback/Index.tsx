import { useEffect, useState } from 'react';

type Props = {
  src?: string | null;
  fallbackSrc: string;
  alt: string;
  className?: string;
};

export default function ImageWithFallback({ src, fallbackSrc, alt, className }: Props) {
  const [quebrada, setQuebrada] = useState(false);

  useEffect(() => { setQuebrada(false); }, [src]);

  const mostrarFallback = !src || quebrada;

  return (
    <img
      src={mostrarFallback ? fallbackSrc : src!}
      alt={alt}
      className={className}
      onError={() => setQuebrada(true)}
    />
  );
}
