import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X, Mail, GraduationCap, Calendar, ExternalLink, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../services/api';
import {
  funilDaVaga,
  proximaEtapaVaga,
  rotuloStatus,
  ETAPA_REPROVADO,
  type CandidaturaStatus,
} from '../../../constants/candidaturaStatus';
import EmptyState from '../../../components/EmptyState/Index';
import ChatCandidatura from '../../../components/ChatCandidatura/Index';
import './Styles.css';

interface Vaga {
  id: number;
  titulo: string;
  setor: string | null;
  etapas: string[] | null;
}

interface Aluno {
  nome: string;
  email?: string | null;
  curso: string | null;
  bio?: string | null;
  habilidades?: string | null;
  habilidadesRel?: { id: number; nome: string }[];
  linkedin?: string | null;
  portfolio?: string | null;
  ano_formatura?: number | null;
}

interface Candidato {
  id: number;
  etapa: CandidaturaStatus;
  matchScore: number;
  aluno?: Aluno;
}

function parseHabilidades(raw?: string | null): string[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function corMatch(score: number): string {
  if (score >= 70) return '#16a34a';
  if (score >= 40) return '#f59e0b';
  return '#9ca3af';
}

export default function TalentosPage() {
  const [searchParams] = useSearchParams();
  const [vagas, setVagas] = useState<Vaga[]>([]);
  const [vagaSelId, setVagaSelId] = useState<number | null>(null);
  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [selecionados, setSelecionados] = useState<number[]>([]);
  const [busca, setBusca] = useState('');
  const [curriculo, setCurriculo] = useState<Aluno | null>(null);

  // modal de reprovação (motivo). alvo guarda os ids a reprovar.
  const [reprovar, setReprovar] = useState<{ ids: number[] } | null>(null);
  const [motivo, setMotivo] = useState('');

  // chat e agendamento de entrevista
  const [chatId, setChatId] = useState<number | null>(null);
  const [entrevistaCand, setEntrevistaCand] = useState<Candidato | null>(null);
  const [formEntrevista, setFormEntrevista] = useState({ data: '', local: '', link: '' });

  const vagaSel = vagas.find((v) => v.id === vagaSelId) || null;

  useEffect(() => {
    api.get<Vaga[]>('/vagas').then((res) => {
      setVagas(res.data);
      if (res.data.length === 0) return;
      const paramId = Number(searchParams.get('vaga'));
      const vagaAlvo = paramId && res.data.find((v) => v.id === paramId);
      setVagaSelId(vagaAlvo ? vagaAlvo.id : res.data[0].id);
    }).catch(() => setVagas([]));
  }, []);

  // carrega os candidatos da vaga selecionada (com etapa + match score)
  const carregarCandidatos = (vagaId: number) => {
    setCarregando(true);
    setSelecionados([]);
    api
      .get<Candidato[]>(`/candidaturas/vaga/${vagaId}`)
      .then((res) => setCandidatos(res.data))
      .catch(() => setCandidatos([]))
      .finally(() => setCarregando(false));
  };

  useEffect(() => {
    if (vagaSelId) carregarCandidatos(vagaSelId);
  }, [vagaSelId]);

  // colunas do quadro = funil da vaga + coluna lateral de reprovados
  const colunas = useMemo<CandidaturaStatus[]>(
    () => [...funilDaVaga(vagaSel?.etapas), ETAPA_REPROVADO],
    [vagaSel]
  );

  const normalizar = (t: string) =>
    t ? t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') : '';

  const candidatosFiltrados = useMemo(() => {
    const termo = normalizar(busca);
    if (!termo) return candidatos;
    return candidatos.filter(
      (c) =>
        normalizar(c.aluno?.nome || '').includes(termo) ||
        normalizar(c.aluno?.curso || '').includes(termo)
    );
  }, [candidatos, busca]);

  const porEtapa = (etapa: CandidaturaStatus) =>
    candidatosFiltrados.filter((c) => c.etapa === etapa);

  // move uma candidatura de etapa (reprovado abre modal de motivo)
  const mover = async (cand: Candidato, etapa: CandidaturaStatus) => {
    if (cand.etapa === etapa) return;
    if (etapa === ETAPA_REPROVADO) {
      setReprovar({ ids: [cand.id] });
      setMotivo('');
      return;
    }
    try {
      await api.put(`/candidaturas/${cand.id}/etapa`, { etapa });
      setCandidatos((prev) => prev.map((c) => (c.id === cand.id ? { ...c, etapa } : c)));
      if (etapa === 'contratado') toast.success(`${cand.aluno?.nome || 'Candidato'} contratado!`);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } })?.response?.data?.error;
      toast.error(msg || 'Não foi possível mover o candidato.');
    }
  };

  const avancar = (cand: Candidato) => {
    const prox = proximaEtapaVaga(vagaSel?.etapas, cand.etapa);
    if (!prox) return;
    mover(cand, prox);
  };

  // ações em massa
  const moverLote = async (etapa: CandidaturaStatus) => {
    if (selecionados.length === 0) return;
    if (etapa === ETAPA_REPROVADO) {
      setReprovar({ ids: [...selecionados] });
      setMotivo('');
      return;
    }
    try {
      await api.put('/candidaturas/mover-lote', { ids: selecionados, etapa });
      toast.success(`${selecionados.length} candidato(s) movido(s).`);
      if (vagaSelId) carregarCandidatos(vagaSelId);
    } catch {
      toast.error('Não foi possível mover os candidatos.');
    }
  };

  const confirmarReprovacao = async () => {
    if (!reprovar) return;
    if (!motivo.trim()) {
      toast.error('Informe o motivo da reprovação.');
      return;
    }
    try {
      if (reprovar.ids.length === 1) {
        await api.put(`/candidaturas/${reprovar.ids[0]}/etapa`, { etapa: ETAPA_REPROVADO, motivo });
      } else {
        await api.put('/candidaturas/mover-lote', { ids: reprovar.ids, etapa: ETAPA_REPROVADO, motivo });
      }
      toast.success('Candidatura(s) reprovada(s).');
      setReprovar(null);
      setMotivo('');
      if (vagaSelId) carregarCandidatos(vagaSelId);
    } catch {
      toast.error('Não foi possível reprovar.');
    }
  };

  const toggleSel = (id: number) =>
    setSelecionados((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const abrirEntrevista = (cand: Candidato) => {
    setEntrevistaCand(cand);
    setFormEntrevista({ data: '', local: '', link: '' });
  };

  const salvarEntrevista = async () => {
    if (!entrevistaCand) return;
    try {
      await api.put(`/candidaturas/${entrevistaCand.id}/entrevista`, {
        entrevista_data: formEntrevista.data || null,
        entrevista_local: formEntrevista.local || null,
        entrevista_link: formEntrevista.link || null,
      });
      toast.success('Entrevista agendada e candidato notificado.');
      setEntrevistaCand(null);
    } catch {
      toast.error('Não foi possível agendar a entrevista.');
    }
  };

  return (
    <div className="pagina-wrapper-talentosCandidatos">
      <main className="main-content-talentosCandidatos">
        <header className="secao-header-talentosCandidatos">
          <h1>Processo Seletivo</h1>
        </header>

        {/* SELEÇÃO DE VAGA + BUSCA */}
        <div className="talentos-controles">
          <select
            className="talentos-select-vaga"
            value={vagaSelId ?? ''}
            onChange={(e) => setVagaSelId(Number(e.target.value))}
          >
            {vagas.length === 0 && <option>Nenhuma vaga</option>}
            {vagas.map((v) => (
              <option key={v.id} value={v.id}>{v.titulo}</option>
            ))}
          </select>
          <input
            className="talentos-busca"
            placeholder="Buscar candidato por nome/curso..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        {/* BARRA DE AÇÕES EM MASSA */}
        {selecionados.length > 0 && (
          <div className="talentos-massa">
            <span>{selecionados.length} selecionado(s)</span>
            <div className="talentos-massa-acoes">
              {colunas.filter((c) => c !== ETAPA_REPROVADO).map((c) => (
                <button key={c} onClick={() => moverLote(c)}>{rotuloStatus(c, 'empresa')}</button>
              ))}
              <button className="talentos-massa-reprovar" onClick={() => moverLote(ETAPA_REPROVADO)}>
                Reprovar
              </button>
            </div>
          </div>
        )}

        {vagas.length === 0 ? (
          <EmptyState titulo="Nenhuma vaga cadastrada" descricao="Crie uma vaga para receber candidatos." />
        ) : carregando ? (
          <p className="talentos-carregando">Carregando candidatos...</p>
        ) : (
          /* QUADRO KANBAN */
          <div className="kanban">
            {colunas.map((etapa) => {
              const itens = porEtapa(etapa);
              return (
                <div
                  key={etapa}
                  className={`kanban-coluna ${etapa === ETAPA_REPROVADO ? 'reprovados' : ''}`}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const id = Number(e.dataTransfer.getData('text/plain'));
                    const cand = candidatos.find((c) => c.id === id);
                    if (cand) mover(cand, etapa);
                  }}
                >
                  <div className="kanban-coluna-header">
                    <span>{rotuloStatus(etapa, 'empresa')}</span>
                    <span className="kanban-contador">{itens.length}</span>
                  </div>

                  <div className="kanban-cards">
                    {itens.length === 0 && <p className="kanban-vazio">—</p>}
                    {itens.map((cand) => {
                      const prox = proximaEtapaVaga(vagaSel?.etapas, cand.etapa);
                      return (
                        <div
                          key={cand.id}
                          className="kanban-card"
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData('text/plain', String(cand.id))}
                        >
                          <div className="kanban-card-topo">
                            <input
                              type="checkbox"
                              checked={selecionados.includes(cand.id)}
                              onChange={() => toggleSel(cand.id)}
                            />
                            <span
                              className="kanban-match"
                              style={{ background: corMatch(cand.matchScore) }}
                              title="Compatibilidade"
                            >
                              {cand.matchScore}%
                            </span>
                          </div>

                          <h4>{cand.aluno?.nome || 'Candidato'}</h4>
                          <span className="kanban-curso">{cand.aluno?.curso || '—'}</span>

                          <div className="kanban-card-acoes">
                            <button className="kanban-link" onClick={() => cand.aluno && setCurriculo(cand.aluno)}>
                              Currículo
                            </button>
                            <button className="kanban-link" onClick={() => setChatId(cand.id)}>
                              Conversar
                            </button>
                            {etapa !== ETAPA_REPROVADO && (
                              <>
                                <button className="kanban-link" onClick={() => abrirEntrevista(cand)}>
                                  Entrevista
                                </button>
                                {prox && (
                                  <button className="kanban-avancar" onClick={() => avancar(cand)} title={`Mover para ${rotuloStatus(prox, 'empresa')}`}>
                                    <ChevronRight size={14} /> {rotuloStatus(prox, 'empresa')}
                                  </button>
                                )}
                                <button className="kanban-reprovar" onClick={() => mover(cand, ETAPA_REPROVADO)}>
                                  Reprovar
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* CHAT */}
      {chatId && (
        <ChatCandidatura
          candidaturaId={chatId}
          titulo="Conversa com candidato"
          onFechar={() => setChatId(null)}
        />
      )}

      {/* MODAL AGENDAR ENTREVISTA */}
      {entrevistaCand && (
        <div className="curriculo-overlay-talentos" onClick={() => setEntrevistaCand(null)}>
          <div className="reprovar-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Agendar entrevista</h3>
            <p className="reprovar-ajuda">{entrevistaCand.aluno?.nome} será notificado e poderá confirmar.</p>
            <label className="entrevista-label">Data e hora</label>
            <input
              type="datetime-local"
              value={formEntrevista.data}
              onChange={(e) => setFormEntrevista((f) => ({ ...f, data: e.target.value }))}
            />
            <label className="entrevista-label">Local (presencial)</label>
            <input
              type="text"
              placeholder="Ex.: Unidade IEMA — Sala 2"
              value={formEntrevista.local}
              onChange={(e) => setFormEntrevista((f) => ({ ...f, local: e.target.value }))}
            />
            <label className="entrevista-label">Link (online)</label>
            <input
              type="text"
              placeholder="Ex.: https://meet.google.com/..."
              value={formEntrevista.link}
              onChange={(e) => setFormEntrevista((f) => ({ ...f, link: e.target.value }))}
            />
            <div className="reprovar-acoes">
              <button className="btn-cancelar-edicao" onClick={() => setEntrevistaCand(null)}>Cancelar</button>
              <button className="kanban-avancar" onClick={salvarEntrevista}>Agendar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL MOTIVO DE REPROVAÇÃO */}
      {reprovar && (
        <div className="curriculo-overlay-talentos" onClick={() => setReprovar(null)}>
          <div className="reprovar-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Motivo da reprovação</h3>
            <p className="reprovar-ajuda">O candidato verá este feedback em "Minhas candidaturas".</p>
            <textarea
              rows={4}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ex.: Perfil não compatível com os requisitos da vaga."
            />
            <div className="reprovar-acoes">
              <button className="btn-cancelar-edicao" onClick={() => setReprovar(null)}>Cancelar</button>
              <button className="talentos-massa-reprovar" onClick={confirmarReprovacao}>Confirmar reprovação</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CURRÍCULO */}
      {curriculo && (
        <div className="curriculo-overlay-talentos" onClick={() => setCurriculo(null)}>
          <div className="curriculo-modal-talentos" onClick={(e) => e.stopPropagation()}>
            <div className="curriculo-header-talentos">
              <div>
                <h2>{curriculo.nome}</h2>
                <span className="curriculo-curso-talentos">{curriculo.curso || 'Curso não informado'}</span>
              </div>
              <button className="curriculo-fechar-talentos" onClick={() => setCurriculo(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="curriculo-corpo-talentos">
              <ul className="curriculo-meta-talentos">
                {curriculo.email && <li><Mail size={15} /> {curriculo.email}</li>}
                {curriculo.ano_formatura && <li><Calendar size={15} /> Formatura: {curriculo.ano_formatura}</li>}
                <li><GraduationCap size={15} /> {curriculo.curso || '—'}</li>
              </ul>

              <div className="curriculo-secao-talentos">
                <h3>Sobre</h3>
                <p>{curriculo.bio || 'Nenhuma biografia informada.'}</p>
              </div>

              <div className="curriculo-secao-talentos">
                <h3>Habilidades</h3>
                {parseHabilidades(curriculo.habilidades).length > 0 ? (
                  <div className="curriculo-skills-talentos">
                    {parseHabilidades(curriculo.habilidades).map((h) => (
                      <span key={h} className="curriculo-skill-talentos">{h}</span>
                    ))}
                  </div>
                ) : (
                  <p>Nenhuma habilidade cadastrada.</p>
                )}
              </div>

              {(curriculo.linkedin || curriculo.portfolio) && (
                <div className="curriculo-secao-talentos">
                  <h3>Links</h3>
                  <div className="curriculo-links-talentos">
                    {curriculo.linkedin && (
                      <a href={curriculo.linkedin} target="_blank" rel="noreferrer">
                        <ExternalLink size={14} /> LinkedIn
                      </a>
                    )}
                    {curriculo.portfolio && (
                      <a href={curriculo.portfolio} target="_blank" rel="noreferrer">
                        <ExternalLink size={14} /> Portfólio
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
