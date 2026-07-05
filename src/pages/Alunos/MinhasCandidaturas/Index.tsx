import { useState, useEffect } from "react";
import { X, ClipboardList, Check, MessageSquare, CalendarClock } from "lucide-react";
import toast from "react-hot-toast";
import BuscadeMinhasCadidaturas from "../../../components/BuscadePesquisa/Index";
import StatusCandidatura from "../../../components/StatusCandidatura/Index";
import { useConfirm } from "../../../components/ConfirmDialog/Index";
import { SkeletonCards } from "../../../components/Skeleton/Index";
import EmptyState from "../../../components/EmptyState/Index";
import ChatCandidatura from "../../../components/ChatCandidatura/Index";
import {
  STATUS_CANCELAVEIS,
  ETAPA_REPROVADO,
  funilDaVaga,
  rotuloStatus,
  type CandidaturaStatus,
} from "../../../constants/candidaturaStatus";
import api from "../../../services/api";
import "./Styles.css";

type CandidaturaAPI = {
  id: number;
  etapa: CandidaturaStatus;
  motivo_reprovacao: string | null;
  entrevista_data: string | null;
  entrevista_local: string | null;
  entrevista_link: string | null;
  entrevista_confirmada: boolean | null;
  createdAt: string;
  vaga?: {
    titulo: string;
    setor: string | null;
    etapas: string[] | null;
    empresa?: { nome: string } | null;
  };
};

type Candidatura = {
  id: number;
  empresa: string;
  setor: string;
  cargo: string;
  etapa: CandidaturaStatus;
  motivo: string | null;
  etapasVaga: string[] | null;
  entrevistaData: string | null;
  entrevistaLocal: string | null;
  entrevistaLink: string | null;
  entrevistaConfirmada: boolean | null;
  data: string;
};

export default function MinhasCandidaturas() {
  const confirmar = useConfirm();
  const [termoBusca, setTermoBusca] = useState("");
  const [minhasVagas, setMinhasVagas] = useState<Candidatura[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [cancelandoId, setCancelandoId] = useState<number | null>(null);
  const [chatId, setChatId] = useState<number | null>(null);

  const carregar = () => {
    api
      .get<CandidaturaAPI[]>("/candidaturas/minhas")
      .then((res) => {
        const lista = res.data.map((c) => ({
          id: c.id,
          empresa: c.vaga?.empresa?.nome || "Empresa",
          setor: c.vaga?.setor || "—",
          cargo: c.vaga?.titulo || "Vaga",
          etapa: c.etapa,
          motivo: c.motivo_reprovacao,
          etapasVaga: c.vaga?.etapas ?? null,
          entrevistaData: c.entrevista_data,
          entrevistaLocal: c.entrevista_local,
          entrevistaLink: c.entrevista_link,
          entrevistaConfirmada: c.entrevista_confirmada,
          data: new Date(c.createdAt).toLocaleDateString("pt-BR"),
        }));
        setMinhasVagas(lista);
      })
      .catch(() => setMinhasVagas([]))
      .finally(() => setCarregando(false));
  };

  useEffect(() => { carregar(); }, []);

  // aluno confirma ou recusa a entrevista
  const responderEntrevista = async (item: Candidatura, confirmada: boolean) => {
    try {
      await api.put(`/candidaturas/${item.id}/entrevista/confirmar`, { confirmada });
      toast.success(confirmada ? "Presença confirmada!" : "Entrevista recusada.");
      carregar();
    } catch {
      toast.error("Não foi possível registrar sua resposta.");
    }
  };

  const cancelarCandidatura = async (item: Candidatura) => {
    const ok = await confirmar({
      titulo: "Retirar candidatura",
      mensagem: `Deseja retirar sua candidatura para "${item.cargo}"?`,
      confirmar: "Retirar",
      perigo: true,
    });
    if (!ok) return;
    setCancelandoId(item.id);
    try {
      await api.delete(`/candidaturas/${item.id}`);
      setMinhasVagas((prev) => prev.filter((c) => c.id !== item.id));
      toast.success("Candidatura retirada.");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Não foi possível cancelar a candidatura.");
    } finally {
      setCancelandoId(null);
    }
  };

  const normalizarTexto = (texto: string) =>
    texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  const vagasFiltradas = minhasVagas.filter((vaga) => {
    const termo = normalizarTexto(termoBusca);
    if (!termo) return true;
    return (
      normalizarTexto(vaga.empresa).includes(termo) ||
      normalizarTexto(vaga.cargo).includes(termo) ||
      normalizarTexto(vaga.setor).includes(termo) ||
      normalizarTexto(rotuloStatus(vaga.etapa, "aluno")).includes(termo)
    );
  });

  // posição atual no funil da vaga (para a linha do tempo)
  const renderTimeline = (item: Candidatura) => {
    if (item.etapa === ETAPA_REPROVADO) return null;
    const funil = funilDaVaga(item.etapasVaga);
    const atual = funil.indexOf(item.etapa);
    return (
      <div className="candidatura-timeline">
        {funil.map((et, i) => {
          const concluida = i < atual;
          const ehAtual = i === atual;
          return (
            <div key={et} className={`tl-passo ${concluida ? "feito" : ""} ${ehAtual ? "atual" : ""}`}>
              <span className="tl-bola">{concluida ? <Check size={12} /> : i + 1}</span>
              <span className="tl-rotulo">{rotuloStatus(et, "aluno")}</span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <section className="vagas-page">
      <header className="vagas-MinhasCandidaturas-header">
        <div className="vagas-MinhasCandidaturas-header-content">
          <h1>Minhas Candidaturas</h1>
          <p>Acompanhe o status dos processos seletivos que você participa.</p>
        </div>
      </header>

      <hr className="divisor-perfil" />

      <BuscadeMinhasCadidaturas
        placeholder="Buscar por empresa, cargo ou status..."
        value={termoBusca}
        onChange={(e) => setTermoBusca(e.target.value)}
      />

      <div className="vagas-lista-container">
        {carregando ? (
          <SkeletonCards quantidade={3} />
        ) : vagasFiltradas.length > 0 ? (
          vagasFiltradas.map((item) => (
            <div key={item.id} className="vaga-item-completo dashboard-card-bg coluna">
              <div className="candidatura-topo">
                <div className="vaga-info-principal">
                  <div className="vaga-avatar-empresa" title={item.empresa}>
                    {item.empresa.charAt(0)}
                  </div>
                  <div>
                    <h4>{item.cargo}</h4>
                    <p className="vaga-empresa-nome">
                      {item.empresa}
                      {item.setor !== "—" ? ` • ${item.setor}` : ""} • Inscrito em {item.data}
                    </p>
                  </div>
                </div>

                <div className="vaga-acoes-candidatura">
                  <StatusCandidatura status={item.etapa} perspectiva="aluno" />
                  <button className="btn-conversar-candidatura" onClick={() => setChatId(item.id)} title="Conversar com a empresa">
                    <MessageSquare size={15} /> Conversar
                  </button>
                  {STATUS_CANCELAVEIS.includes(item.etapa) && (
                    <button
                      className="btn-cancelar-candidatura"
                      onClick={() => cancelarCandidatura(item)}
                      disabled={cancelandoId === item.id}
                      title="Retirar candidatura"
                    >
                      <X size={15} />
                      {cancelandoId === item.id ? "Cancelando..." : "Cancelar"}
                    </button>
                  )}
                </div>
              </div>

              {renderTimeline(item)}

              {/* CONVITE DE ENTREVISTA */}
              {item.entrevistaData && item.etapa !== ETAPA_REPROVADO && (
                <div className="candidatura-entrevista">
                  <div className="entrevista-info">
                    <CalendarClock size={16} />
                    <div>
                      <strong>Entrevista: {new Date(item.entrevistaData).toLocaleString("pt-BR")}</strong>
                      {item.entrevistaLocal && <span> • {item.entrevistaLocal}</span>}
                      {item.entrevistaLink && (
                        <span> • <a href={item.entrevistaLink} target="_blank" rel="noreferrer">acessar link</a></span>
                      )}
                    </div>
                  </div>
                  {item.entrevistaConfirmada === null ? (
                    <div className="entrevista-acoes">
                      <button className="btn-confirmar-entrevista" onClick={() => responderEntrevista(item, true)}>Confirmar</button>
                      <button className="btn-recusar-entrevista" onClick={() => responderEntrevista(item, false)}>Recusar</button>
                    </div>
                  ) : (
                    <span className={`entrevista-status ${item.entrevistaConfirmada ? "ok" : "no"}`}>
                      {item.entrevistaConfirmada ? "Presença confirmada" : "Você recusou"}
                    </span>
                  )}
                </div>
              )}

              {item.etapa === ETAPA_REPROVADO && item.motivo && (
                <div className="candidatura-feedback">
                  <strong>Feedback da empresa:</strong> {item.motivo}
                </div>
              )}
            </div>
          ))
        ) : (
          <EmptyState
            icone={<ClipboardList size={40} />}
            titulo="Nenhuma candidatura"
            descricao="Você ainda não se candidatou a nenhuma vaga — explore as vagas compatíveis com seu curso."
          />
        )}
      </div>

      {chatId && (
        <ChatCandidatura
          candidaturaId={chatId}
          titulo="Conversa com a empresa"
          onFechar={() => setChatId(null)}
        />
      )}
    </section>
  );
}
