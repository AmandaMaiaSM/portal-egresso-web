import { useEffect, useState, type ReactNode } from 'react';
import { gradiente } from '../../utils/trilhaGradiente';

type Props = {
  src?: string | null;
  titulo: string;
  className: string;
  children?: ReactNode;
};

export default function GradientImageCard({ src, titulo, className, children }: Props) {
  const [carregou, setCarregou] = useState(false);

  useEffect(() => {
    setCarregou(false);
    if (!src) return;

    let cancelado = false;
    const img = new Image();
    img.onload = () => { if (!cancelado) setCarregou(true); };
    img.onerror = () => { if (!cancelado) setCarregou(false); };
    img.src = src;

    return () => { cancelado = true; };
  }, [src]);

  const usarImagem = !!src && carregou;

  return (
    <div
      className={className}
      style={usarImagem
        ? { backgroundImage: `url(${src})`, backgroundSize: 'cover', backgroundPosition: 'center' }
        : { background: gradiente(titulo) }}
    >
      {children}
    </div>
  );
}
