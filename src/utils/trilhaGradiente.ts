export const GRADIENTES = [
  'linear-gradient(135deg,#1e40af,#3b82f6)',
  'linear-gradient(135deg,#065f46,#10b981)',
  'linear-gradient(135deg,#7c2d12,#f97316)',
  'linear-gradient(135deg,#581c87,#a855f7)',
  'linear-gradient(135deg,#0e7490,#22d3ee)',
  'linear-gradient(135deg,#9f1239,#f43f5e)',
];

export function gradiente(titulo: string) {
  let h = 0;
  for (let i = 0; i < titulo.length; i++) h = (h * 31 + titulo.charCodeAt(i)) % GRADIENTES.length;
  return GRADIENTES[Math.abs(h)];
}
