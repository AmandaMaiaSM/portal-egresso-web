import { X, Building2, Tag, Layers, MapPin, Wallet, Clock, CalendarClock, Users } from "lucide-react";
import type { VagaDetalhe } from "../../types/vaga";
import "./Styles.css";

interface Props {
  vaga: VagaDetalhe;
  jaCandidatou: boolean;
  candidatando: boolean;
  onCandidatar: (id: number) => void;
  onFechar: () => void;
}

const MODALIDADE_ROTULO: Record<string, string> = {
  presencial: "Presencial",
  remoto: "Remoto",
  hibrido: "Híbrido",
};

function formatarSalario(v: VagaDetalhe): string | null {
  if (v.salario_combinar) return "A combinar";
  const fmt = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  if (v.salario_min && v.salario_max) return `${fmt(v.salario_min)} – ${fmt(v.salario_max)}`;
  if (v.salario_min) return `A partir de ${fmt(v.salario_min)}`;
  if (v.salario_max) return `Até ${fmt(v.salario_max)}`;
  return null;
}

// Modal de detalhe rico da vaga, reutilizado pelo aluno (vagas compatíveis / perfil).
export default function VagaDetalheModal({ vaga, jaCandidatou, candidatando, onCandidatar, onFechar }: Props) {
  const salario = formatarSalario(vaga);
  const prazo = vaga.data_fim ? new Date(vaga.data_fim).toLocaleDateString("pt-BR") : null;

  return (
    <div className="vaga-detalhe-overlay" onClick={onFechar}>
      <div className="vaga-detalhe-modal" onClick={(e) => e.stopPropagation()}>
        <div className="vaga-detalhe-header">
          <h2>{vaga.titulo}</h2>
          <button className="vaga-detalhe-fechar" onClick={onFechar}><X size={20} /></button>
        </div>

        <div className="vaga-detalhe-meta">
          <span><Building2 size={15} /> {vaga.empresa?.nome || "Empresa"}</span>
          {vaga.curso && <span><Tag size={15} /> {vaga.curso}</span>}
          {vaga.setor && <span><Layers size={15} /> {vaga.setor}</span>}
          {vaga.modalidade && <span><MapPin size={15} /> {MODALIDADE_ROTULO[vaga.modalidade] || vaga.modalidade}</span>}
          {salario && <span><Wallet size={15} /> {salario}</span>}
          {vaga.carga_horaria && <span><Clock size={15} /> {vaga.carga_horaria}</span>}
          {vaga.vagas_quantidade ? <span><Users size={15} /> {vaga.vagas_quantidade} vaga(s)</span> : null}
          {prazo && <span><CalendarClock size={15} /> Até {prazo}</span>}
        </div>

        <div className="vaga-detalhe-corpo">
          <h3>Descrição</h3>
          <p>{vaga.descricao || "Sem descrição informada."}</p>

          {vaga.requisitos && (<><h3>Requisitos</h3><p className="pre-linha">{vaga.requisitos}</p></>)}

          {vaga.habilidadesRel && vaga.habilidadesRel.length > 0 && (
            <>
              <h3>Habilidades desejadas</h3>
              <div className="vaga-skills">
                {vaga.habilidadesRel.map((h) => (
                  <span key={h.id} className="vaga-skill-chip">{h.nome}</span>
                ))}
              </div>
            </>
          )}

          {vaga.beneficios && (<><h3>Benefícios</h3><p className="pre-linha">{vaga.beneficios}</p></>)}
        </div>

        <div className="vaga-detalhe-footer">
          <button
            className="btn-candidatar"
            onClick={() => onCandidatar(vaga.id)}
            disabled={jaCandidatou || candidatando}
          >
            {jaCandidatou ? "Candidatura enviada" : candidatando ? "Enviando..." : "Candidatar-se"}
          </button>
        </div>
      </div>
    </div>
  );
}
