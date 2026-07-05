import { ChevronLeft, ChevronRight } from "lucide-react";
import "./Styles.css";

interface PaginacaoProps {
  page: number;
  totalPages: number;
  total?: number;
  onChange: (page: number) => void;
}

// Controle de paginação reutilizável (server-side).
export default function Paginacao({ page, totalPages, total, onChange }: PaginacaoProps) {
  if (totalPages <= 1) {
    // mesmo com 1 página, mostra a contagem quando informada
    return total !== undefined ? (
      <div className="paginacao">
        <span className="paginacao-info">{total} registro(s)</span>
      </div>
    ) : null;
  }

  // janela de no máx. 5 páginas ao redor da atual
  const inicio = Math.max(1, Math.min(page - 2, totalPages - 4));
  const fim = Math.min(totalPages, inicio + 4);
  const paginas: number[] = [];
  for (let i = inicio; i <= fim; i++) paginas.push(i);

  return (
    <div className="paginacao">
      <button
        className="paginacao-btn"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="Página anterior"
      >
        <ChevronLeft size={16} />
      </button>

      {inicio > 1 && <span className="paginacao-reticencias">…</span>}

      {paginas.map((p) => (
        <button
          key={p}
          className={`paginacao-btn ${p === page ? "ativa" : ""}`}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}

      {fim < totalPages && <span className="paginacao-reticencias">…</span>}

      <button
        className="paginacao-btn"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="Próxima página"
      >
        <ChevronRight size={16} />
      </button>

      {total !== undefined && (
        <span className="paginacao-info">{total} registro(s)</span>
      )}
    </div>
  );
}
