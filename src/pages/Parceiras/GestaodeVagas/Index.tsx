import { useState, useEffect } from "react";
import { Pencil, Pause, Play, Square, Trash2, Users, X, GraduationCap, MapPin, Clock, Banknote } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { funilDaVaga, rotuloStatus, type CandidaturaStatus } from "../../../constants/candidaturaStatus";
import toast from "react-hot-toast";
import BucadedePesquisa from "../../../components/BuscadePesquisa/Index";
import Paginacao from "../../../components/Paginacao/Index";
import { useConfirm } from "../../../components/ConfirmDialog/Index";
import type { Paginado } from "../../../types/paginacao";
import api from "../../../services/api";
import "./Styles.css";

const POR_PAGINA = 10;

// etapas intermediárias que a empresa pode ligar/desligar (funil da vaga)
const ETAPAS_CONFIGURAVEIS = [
  { chave: "analise", rotulo: "Em análise" },
  { chave: "entrevista", rotulo: "Entrevista" },
  { chave: "teste", rotulo: "Teste técnico" },
  { chave: "aprovado", rotulo: "Aprovado" },
];

type Vaga = {
  id: number;
  titulo: string;
  curso: string;
  candidaturas_atuais: number;
  limite_candidaturas: number;
  status: "ativa" | "encerrada" | "pausada";
};

type CursoOption = { id: number; nome: string; identificador: string };
type HabilidadeOption = { id: number; nome: string };

type VagaDetalhe = {
  id: number;
  titulo: string;
  status: "ativa" | "encerrada" | "pausada";
  curso: string | null;
  modalidade: string | null;
  setor: string | null;
  carga_horaria: string | null;
  vagas_quantidade: number | null;
  data_inicio: string | null;
  data_fim: string | null;
  salario_min: number | null;
  salario_max: number | null;
  salario_combinar: boolean;
  descricao: string;
  requisitos: string | null;
  habilidadesRel: { id: number; nome: string }[];
  etapas: string[] | null;
  candidaturas_atuais: number;
  limite_candidaturas: number;
};

type CandidatoResumo = { id: number; etapa: CandidaturaStatus; matchScore: number };

const formVazio = {
  titulo: "",
  limite_candidaturas: "",
  setor: "",
  modalidade: "",
  salario_min: "",
  salario_max: "",
  salario_combinar: false,
  carga_horaria: "",
  vagas_quantidade: "",
  data_inicio: "",
  data_fim: "",
  descricao: "",
  requisitos: "",
  beneficios: "",
};

export default function GestaoVagas() {
  const confirmar = useConfirm();
  const navigate = useNavigate();
  const [abaAtiva, setAbaAtiva] = useState<"listagem" | "cadastro">("listagem");
  const [cursosDisponiveis, setCursosDisponiveis] = useState<CursoOption[]>([]);
  const [habilidadesDisponiveis, setHabilidadesDisponiveis] = useState<HabilidadeOption[]>([]);
  const [cursoSelecionado, setCursoSelecionado] = useState("");
  const [habilidadesSel, setHabilidadesSel] = useState<number[]>([]);
  const [etapasSel, setEtapasSel] = useState<string[]>(ETAPAS_CONFIGURAVEIS.map((e) => e.chave));
  const [termoBusca, setTermoBusca] = useState("");
  const [vagas, setVagas] = useState<Vaga[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);

  // paginação server-side
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [refresh, setRefresh] = useState(0);

  const [form, setForm] = useState(formVazio);

  // modal de resumo
  const [modalId, setModalId] = useState<number | null>(null);
  const [modalVaga, setModalVaga] = useState<VagaDetalhe | null>(null);
  const [modalCandidatos, setModalCandidatos] = useState<CandidatoResumo[]>([]);
  const [modalCarregando, setModalCarregando] = useState(false);

  // catálogos (uma vez)
  useEffect(() => {
    api.get<CursoOption[]>("/cursos").then((res) => setCursosDisponiveis(res.data)).catch(() => {});
    api.get<HabilidadeOption[]>("/habilidades").then((res) => setHabilidadesDisponiveis(res.data)).catch(() => {});
  }, []);

  // Lista as vagas da empresa (backend filtra por empresa_id, busca e pagina).
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(POR_PAGINA));
    if (termoBusca) params.set("q", termoBusca);

    api
      .get<Paginado<Vaga>>(`/vagas?${params.toString()}`)
      .then((res) => {
        setVagas(res.data.data);
        setTotalPages(res.data.totalPages);
        setTotal(res.data.total);
      })
      .catch(() => {
        setVagas([]);
        setTotalPages(1);
        setTotal(0);
      });
  }, [page, termoBusca, refresh]);

  const recarregar = () => setRefresh((r) => r + 1);

  const abrirModal = async (id: number) => {
    setModalId(id);
    setModalCarregando(true);
    try {
      const [{ data: vaga }, { data: candidatos }] = await Promise.all([
        api.get<VagaDetalhe>(`/vagas/${id}`),
        api.get<CandidatoResumo[]>(`/candidaturas/vaga/${id}`),
      ]);
      setModalVaga(vaga);
      setModalCandidatos(candidatos);
    } catch {
      toast.error("Não foi possível carregar os detalhes da vaga.");
      setModalId(null);
    } finally {
      setModalCarregando(false);
    }
  };

  const fecharModal = () => {
    setModalId(null);
    setModalVaga(null);
    setModalCandidatos([]);
  };

  const onCampo = (campo: string, valor: string | boolean) =>
    setForm((prev) => ({ ...prev, [campo]: valor }));

  const toggleHabilidade = (id: number) =>
    setHabilidadesSel((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleEtapa = (chave: string) =>
    setEtapasSel((prev) => (prev.includes(chave) ? prev.filter((x) => x !== chave) : [...prev, chave]));

  const resetarForm = () => {
    setForm(formVazio);
    setCursoSelecionado("");
    setHabilidadesSel([]);
    setEtapasSel(ETAPAS_CONFIGURAVEIS.map((e) => e.chave));
    setEditandoId(null);
  };

  // Abre o formulário já preenchido para edição.
  const abrirEdicao = async (id: number) => {
    try {
      const { data } = await api.get(`/vagas/${id}`);
      setForm({
        titulo: data.titulo || "",
        limite_candidaturas: String(data.limite_candidaturas ?? ""),
        setor: data.setor || "",
        modalidade: data.modalidade || "",
        salario_min: data.salario_min != null ? String(data.salario_min) : "",
        salario_max: data.salario_max != null ? String(data.salario_max) : "",
        salario_combinar: !!data.salario_combinar,
        carga_horaria: data.carga_horaria || "",
        vagas_quantidade: data.vagas_quantidade != null ? String(data.vagas_quantidade) : "",
        data_inicio: data.data_inicio ? String(data.data_inicio).slice(0, 10) : "",
        data_fim: data.data_fim ? String(data.data_fim).slice(0, 10) : "",
        descricao: data.descricao || "",
        requisitos: data.requisitos || "",
        beneficios: data.beneficios || "",
      });
      setCursoSelecionado(data.curso_id ? String(data.curso_id) : "");
      setHabilidadesSel(Array.isArray(data.habilidadesRel) ? data.habilidadesRel.map((h: HabilidadeOption) => h.id) : []);
      // etapas configuráveis ativas (sem inscrito/contratado)
      const etapasVaga: string[] = Array.isArray(data.etapas) ? data.etapas : [];
      const intermediarias = etapasVaga.filter((e) => ETAPAS_CONFIGURAVEIS.some((c) => c.chave === e));
      setEtapasSel(intermediarias.length ? intermediarias : ETAPAS_CONFIGURAVEIS.map((e) => e.chave));
      setEditandoId(id);
      setAbaAtiva("cadastro");
    } catch {
      toast.error("Não foi possível carregar a vaga para edição.");
    }
  };

  // Publica nova vaga ou salva a edição.
  const salvarVaga = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cursoSelecionado) {
      toast.error("Selecione um curso para a vaga.");
      return;
    }
    setSalvando(true);
    const payload = {
      titulo: form.titulo,
      descricao: form.descricao,
      requisitos: form.requisitos || null,
      beneficios: form.beneficios || null,
      curso_id: Number(cursoSelecionado),
      setor: form.setor || null,
      modalidade: form.modalidade || null,
      salario_combinar: form.salario_combinar,
      salario_min: form.salario_combinar || !form.salario_min ? null : Number(form.salario_min),
      salario_max: form.salario_combinar || !form.salario_max ? null : Number(form.salario_max),
      carga_horaria: form.carga_horaria || null,
      vagas_quantidade: form.vagas_quantidade ? Number(form.vagas_quantidade) : null,
      data_inicio: form.data_inicio || null,
      data_fim: form.data_fim || null,
      limite_candidaturas: Number(form.limite_candidaturas) || 0,
      habilidades: habilidadesSel,
      // ordem segue o catálogo; backend reinsere inscrito/contratado
      etapas: ETAPAS_CONFIGURAVEIS.filter((c) => etapasSel.includes(c.chave)).map((c) => c.chave),
    };
    try {
      if (editandoId) {
        await api.put(`/vagas/${editandoId}`, payload);
        toast.success("Vaga atualizada com sucesso!");
      } else {
        await api.post("/vagas", payload);
        toast.success("Vaga publicada com sucesso!");
      }
      resetarForm();
      setAbaAtiva("listagem");
      recarregar();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Não foi possível salvar a vaga.";
      toast.error(msg);
    } finally {
      setSalvando(false);
    }
  };

  const alterarStatus = async (vaga: Vaga, status: Vaga["status"]) => {
    if (status === "encerrada") {
      const ok = await confirmar({
        titulo: "Encerrar vaga",
        mensagem: `Encerrar a vaga "${vaga.titulo}"? Ela deixará de aceitar candidaturas.`,
        confirmar: "Encerrar",
        perigo: true,
      });
      if (!ok) return;
    }
    try {
      await api.put(`/vagas/${vaga.id}`, { status });
      recarregar();
    } catch {
      toast.error("Não foi possível alterar o status da vaga.");
    }
  };

  const excluirVaga = async (vaga: Vaga) => {
    const ok = await confirmar({
      titulo: "Excluir vaga",
      mensagem: `Excluir definitivamente a vaga "${vaga.titulo}"? Esta ação não pode ser desfeita.`,
      confirmar: "Excluir",
      perigo: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/vagas/${vaga.id}`);
      toast.success("Vaga excluída.");
      recarregar();
    } catch {
      toast.error("Não foi possível excluir a vaga.");
    }
  };

  return (
    <section className="gestao-vagas-container">
      {/* HEADER */}
      <header className="page-header">
        <div>
          <h1>Minhas Vagas</h1>
          <BucadedePesquisa
            placeholder="Pesquisar vagas..."
            onBuscar={(t) => { setTermoBusca(t); setPage(1); }}
          />
          <p className="page-subtitle">
            Gerencie suas vagas, acompanhe candidatos e publique novas oportunidades.
          </p>
        </div>

        <div className="tabs">
          <button className={abaAtiva === "listagem" ? "active" : ""} onClick={() => setAbaAtiva("listagem")}>
            Minhas Vagas
          </button>
          <button
            className={abaAtiva === "cadastro" ? "active" : ""}
            onClick={() => { resetarForm(); setAbaAtiva("cadastro"); }}
          >
            Nova Vaga
          </button>
        </div>
      </header>

      {/* listagem de vagas */}
      {abaAtiva === "listagem" && (
        <>
        <div className="vagas-grid">
          {vagas.length === 0 && <p>Nenhuma vaga cadastrada ainda.</p>}
          {vagas.map((vaga) => {
            const percentual = Math.min(
              (vaga.candidaturas_atuais / (vaga.limite_candidaturas || 1)) * 100,
              100
            );

            return (
              <article
                key={vaga.id}
                className={`vaga-card ${vaga.status}`}
                onClick={() => abrirModal(vaga.id)}
              >
                <span className={`vaga-badge ${vaga.status}`}>{vaga.status}</span>

                <h3>{vaga.titulo}</h3>
                <p className="vaga-curso"><strong>Curso:</strong> {vaga.curso}</p>

                <div className="vaga-progress">
                  <span>{vaga.candidaturas_atuais} de {vaga.limite_candidaturas} candidatos</span>
                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${percentual >= 90 ? "alerta" : ""}`}
                      style={{ width: `${percentual}%` }}
                    />
                  </div>
                </div>

                <div className="vaga-acoes-gestao" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="btn-acao-vaga candidatos"
                    onClick={() => navigate(`/painel-empresa/candidatos?vaga=${vaga.id}`)}
                  >
                    <Users size={15} /> Ver candidatos
                  </button>
                  <button className="btn-acao-vaga editar" onClick={() => abrirEdicao(vaga.id)}>
                    <Pencil size={15} /> Editar
                  </button>
                  {vaga.status === "ativa" && (
                    <button className="btn-acao-vaga pausar" onClick={() => alterarStatus(vaga, "pausada")}>
                      <Pause size={15} /> Pausar
                    </button>
                  )}
                  {vaga.status === "pausada" && (
                    <button className="btn-acao-vaga reativar" onClick={() => alterarStatus(vaga, "ativa")}>
                      <Play size={15} /> Reativar
                    </button>
                  )}
                  {vaga.status !== "encerrada" && (
                    <button className="btn-acao-vaga encerrar" onClick={() => alterarStatus(vaga, "encerrada")}>
                      <Square size={15} /> Encerrar
                    </button>
                  )}
                  <button className="btn-acao-vaga excluir" onClick={() => excluirVaga(vaga)} title="Excluir vaga">
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        <Paginacao page={page} totalPages={totalPages} total={total} onChange={setPage} />
        </>
      )}

      {/* Cadastrar / Editar vaga */}
      {abaAtiva === "cadastro" && (
        <form className="form-card" onSubmit={salvarVaga}>
          <h2>{editandoId ? "Editar Vaga" : "Publicar Nova Vaga"}</h2>

          <div className="form-group">
            <label>Título da vaga</label>
            <input
              type="text"
              placeholder="Ex: Estágio em Suporte"
              value={form.titulo}
              onChange={(e) => onCampo("titulo", e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Curso técnico desejado</label>
              <select value={cursoSelecionado} onChange={(e) => setCursoSelecionado(e.target.value)} required>
                <option value="">Selecione um curso...</option>
                {cursosDisponiveis.map((c) => (
                  <option key={c.id} value={String(c.id)}>{c.nome}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Modalidade</label>
              <select value={form.modalidade} onChange={(e) => onCampo("modalidade", e.target.value)}>
                <option value="">Não informada</option>
                <option value="presencial">Presencial</option>
                <option value="remoto">Remoto</option>
                <option value="hibrido">Híbrido</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Setor</label>
              <input type="text" placeholder="Ex: Tecnologia da Informação" value={form.setor} onChange={(e) => onCampo("setor", e.target.value)} />
            </div>
            <div className="form-group">
              <label>Carga horária</label>
              <input type="text" placeholder="Ex: 40h semanais" value={form.carga_horaria} onChange={(e) => onCampo("carga_horaria", e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Limite de candidatos</label>
              <input type="number" placeholder="Ex: 50" value={form.limite_candidaturas} onChange={(e) => onCampo("limite_candidaturas", e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Nº de vagas abertas</label>
              <input type="number" placeholder="Ex: 2" value={form.vagas_quantidade} onChange={(e) => onCampo("vagas_quantidade", e.target.value)} />
            </div>
          </div>

          {/* SALÁRIO */}
          <div className="form-row">
            <div className="form-group">
              <label>Salário mínimo (R$)</label>
              <input type="number" value={form.salario_min} disabled={form.salario_combinar} onChange={(e) => onCampo("salario_min", e.target.value)} />
            </div>
            <div className="form-group">
              <label>Salário máximo (R$)</label>
              <input type="number" value={form.salario_max} disabled={form.salario_combinar} onChange={(e) => onCampo("salario_max", e.target.value)} />
            </div>
          </div>
          <label className="form-check">
            <input type="checkbox" checked={form.salario_combinar} onChange={(e) => onCampo("salario_combinar", e.target.checked)} />
            Salário a combinar
          </label>

          <div className="form-row">
            <div className="form-group">
              <label>Data de publicação</label>
              <input type="date" value={form.data_inicio} onChange={(e) => onCampo("data_inicio", e.target.value)} />
            </div>
            <div className="form-group">
              <label>Data de encerramento (prazo)</label>
              <input type="date" value={form.data_fim} onChange={(e) => onCampo("data_fim", e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label>Descrição da vaga</label>
            <textarea rows={4} placeholder="Responsabilidades e contexto da vaga..." value={form.descricao} onChange={(e) => onCampo("descricao", e.target.value)} required />
          </div>

          <div className="form-group">
            <label>Requisitos</label>
            <textarea rows={3} placeholder="O que o candidato precisa ter..." value={form.requisitos} onChange={(e) => onCampo("requisitos", e.target.value)} />
          </div>

          <div className="form-group">
            <label>Benefícios</label>
            <textarea rows={2} placeholder="Vale-transporte, plano de saúde..." value={form.beneficios} onChange={(e) => onCampo("beneficios", e.target.value)} />
          </div>

          {/* HABILIDADES REQUERIDAS */}
          <div className="form-group">
            <label>Habilidades requeridas</label>
            <div className="chips-selecao">
              {habilidadesDisponiveis.length === 0 && <span className="chips-vazio">Nenhuma habilidade cadastrada.</span>}
              {habilidadesDisponiveis.map((h) => (
                <button
                  type="button"
                  key={h.id}
                  className={`chip ${habilidadesSel.includes(h.id) ? "chip-ativo" : ""}`}
                  onClick={() => toggleHabilidade(h.id)}
                >
                  {h.nome}
                </button>
              ))}
            </div>
          </div>

          {/* ETAPAS DO FUNIL */}
          <div className="form-group">
            <label>Etapas do processo seletivo</label>
            <p className="form-ajuda">"Inscrito" e "Contratado" são sempre incluídas. Selecione as etapas intermediárias desta vaga:</p>
            <div className="chips-selecao">
              {ETAPAS_CONFIGURAVEIS.map((et) => (
                <button
                  type="button"
                  key={et.chave}
                  className={`chip ${etapasSel.includes(et.chave) ? "chip-ativo" : ""}`}
                  onClick={() => toggleEtapa(et.chave)}
                >
                  {et.rotulo}
                </button>
              ))}
            </div>
          </div>

          <div className="form-acoes">
            {editandoId && (
              <button type="button" className="btn-cancelar-edicao" onClick={() => { resetarForm(); setAbaAtiva("listagem"); }}>
                Cancelar
              </button>
            )}
            <button type="submit" className="btn-submit" disabled={salvando}>
              {salvando ? "Salvando..." : editandoId ? "Salvar alterações" : "Publicar vaga"}
            </button>
          </div>
        </form>
      )}
      {/* MODAL RESUMO DA VAGA */}
      {modalId && (
        <div className="mr-overlay" onClick={fecharModal}>
          <div className="mr-modal" onClick={(e) => e.stopPropagation()}>
            {modalCarregando || !modalVaga ? (
              <div className="mr-loading">Carregando detalhes...</div>
            ) : (() => {
              const funil = funilDaVaga(modalVaga.etapas);
              const total = modalCandidatos.length;
              const reprovados = modalCandidatos.filter((c) => c.etapa === "reprovado").length;
              const ativos = modalCandidatos.filter((c) => c.etapa !== "reprovado");
              const avgScore = ativos.length
                ? Math.round(ativos.reduce((s, c) => s + c.matchScore, 0) / ativos.length)
                : 0;
              const corScore = (s: number) =>
                s >= 70 ? "#16a34a" : s >= 40 ? "#f59e0b" : "#9ca3af";
              const fmtSalario = (v: number) =>
                v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
              const fmtData = (d: string) =>
                new Date(d).toLocaleDateString("pt-BR");
              const pctInscricao = Math.min(
                (modalVaga.candidaturas_atuais / (modalVaga.limite_candidaturas || 1)) * 100,
                100
              );

              return (
                <>
                  {/* HEADER */}
                  <div className="mr-header">
                    <div className="mr-header-texto">
                      <span className={`mr-badge ${modalVaga.status}`}>{modalVaga.status}</span>
                      <h2>{modalVaga.titulo}</h2>
                    </div>
                    <button className="mr-fechar" onClick={fecharModal}>
                      <X size={20} />
                    </button>
                  </div>

                  {/* BODY */}
                  <div className="mr-body">

                    {/* ESQUERDA — dados da vaga */}
                    <div className="mr-esq">
                      <div className="mr-info-grid">
                        {modalVaga.curso && (
                          <div className="mr-info-item">
                            <GraduationCap size={15} />
                            <span>{modalVaga.curso}</span>
                          </div>
                        )}
                        {modalVaga.modalidade && (
                          <div className="mr-info-item">
                            <MapPin size={15} />
                            <span className="mr-capitalize">{modalVaga.modalidade}</span>
                          </div>
                        )}
                        {modalVaga.setor && (
                          <div className="mr-info-item">
                            <Banknote size={15} />
                            <span>{modalVaga.setor}</span>
                          </div>
                        )}
                        {modalVaga.carga_horaria && (
                          <div className="mr-info-item">
                            <Clock size={15} />
                            <span>{modalVaga.carga_horaria}</span>
                          </div>
                        )}
                        {modalVaga.vagas_quantidade != null && (
                          <div className="mr-info-item">
                            <Users size={15} />
                            <span>{modalVaga.vagas_quantidade} vaga(s)</span>
                          </div>
                        )}
                        {(modalVaga.salario_combinar || modalVaga.salario_min || modalVaga.salario_max) && (
                          <div className="mr-info-item">
                            <Banknote size={15} />
                            <span>
                              {modalVaga.salario_combinar
                                ? "A combinar"
                                : [
                                    modalVaga.salario_min && fmtSalario(modalVaga.salario_min),
                                    modalVaga.salario_max && fmtSalario(modalVaga.salario_max),
                                  ]
                                    .filter(Boolean)
                                    .join(" – ")}
                            </span>
                          </div>
                        )}
                      </div>

                      {(modalVaga.data_inicio || modalVaga.data_fim) && (
                        <div className="mr-datas">
                          {modalVaga.data_inicio && (
                            <span>Publicação: <strong>{fmtData(modalVaga.data_inicio)}</strong></span>
                          )}
                          {modalVaga.data_fim && (
                            <span>Encerramento: <strong>{fmtData(modalVaga.data_fim)}</strong></span>
                          )}
                        </div>
                      )}

                      {modalVaga.descricao && (
                        <div className="mr-secao">
                          <h4>Descrição</h4>
                          <p className="mr-descricao">{modalVaga.descricao}</p>
                        </div>
                      )}

                      {modalVaga.requisitos && (
                        <div className="mr-secao">
                          <h4>Requisitos</h4>
                          <p className="mr-descricao">{modalVaga.requisitos}</p>
                        </div>
                      )}

                      {modalVaga.habilidadesRel?.length > 0 && (
                        <div className="mr-secao">
                          <h4>Habilidades requeridas</h4>
                          <div className="mr-chips">
                            {modalVaga.habilidadesRel.map((h) => (
                              <span key={h.id} className="mr-chip">{h.nome}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* DIREITA — processo seletivo */}
                    <div className="mr-dir">
                      <h4 className="mr-dir-titulo">Processo Seletivo</h4>

                      {/* inscrições */}
                      <div className="mr-bloco">
                        <div className="mr-bloco-linha">
                          <span>Inscrições</span>
                          <strong>{modalVaga.candidaturas_atuais} / {modalVaga.limite_candidaturas}</strong>
                        </div>
                        <div className="progress-bar">
                          <div
                            className={`progress-fill ${pctInscricao >= 90 ? "alerta" : ""}`}
                            style={{ width: `${pctInscricao}%` }}
                          />
                        </div>
                      </div>

                      {/* funil por etapa */}
                      {total > 0 ? (
                        <div className="mr-funil">
                          {funil.map((etapa) => {
                            const n = modalCandidatos.filter((c) => c.etapa === etapa).length;
                            const pct = (n / total) * 100;
                            return (
                              <div key={etapa} className="mr-funil-linha">
                                <span className="mr-funil-rotulo">{rotuloStatus(etapa, "empresa")}</span>
                                <div className="mr-funil-barra">
                                  <div className="mr-funil-fill" style={{ width: `${pct}%` }} />
                                </div>
                                <span className="mr-funil-count">{n}</span>
                              </div>
                            );
                          })}
                          {reprovados > 0 && (
                            <div className="mr-funil-linha">
                              <span className="mr-funil-rotulo mr-funil-reprovado">Reprovados</span>
                              <div className="mr-funil-barra">
                                <div
                                  className="mr-funil-fill mr-funil-fill-reprovado"
                                  style={{ width: `${(reprovados / total) * 100}%` }}
                                />
                              </div>
                              <span className="mr-funil-count mr-funil-reprovado">{reprovados}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="mr-sem-candidatos">Nenhum candidato ainda.</p>
                      )}

                      {/* score médio */}
                      {ativos.length > 0 && (
                        <div className="mr-bloco">
                          <div className="mr-bloco-linha">
                            <span>Compatibilidade média</span>
                            <strong style={{ color: corScore(avgScore) }}>{avgScore}%</strong>
                          </div>
                          <div className="progress-bar">
                            <div
                              className="mr-score-fill"
                              style={{ width: `${avgScore}%`, background: corScore(avgScore) }}
                            />
                          </div>
                        </div>
                      )}

                      <button
                        className="mr-cta"
                        onClick={() => { fecharModal(); navigate(`/painel-empresa/candidatos?vaga=${modalVaga.id}`); }}
                      >
                        <Users size={16} />
                        Abrir Processo Seletivo
                      </button>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </section>
  );
}
