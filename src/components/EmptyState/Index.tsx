import { Inbox } from "lucide-react";
import type { ReactNode } from "react";
import "./Styles.css";

interface EmptyStateProps {
  titulo: string;
  descricao?: string;
  icone?: ReactNode;
  acao?: ReactNode;
}

// Estado vazio padronizado para listagens.
export default function EmptyState({ titulo, descricao, icone, acao }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state-icone">{icone || <Inbox size={40} />}</div>
      <h3 className="empty-state-titulo">{titulo}</h3>
      {descricao && <p className="empty-state-descricao">{descricao}</p>}
      {acao && <div className="empty-state-acao">{acao}</div>}
    </div>
  );
}
