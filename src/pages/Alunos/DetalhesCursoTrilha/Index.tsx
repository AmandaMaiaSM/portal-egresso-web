import { useEffect, useState, useCallback, type JSX } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Award, Clock3, Layers3, CheckCircle2, Circle, ChevronDown, ChevronUp, Play, FileText, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';
import api from '../../../services/api';
import { IMAGEM_PADRAO } from '../../../utils/imagemPadrao';
import ImageWithFallback from '../../../components/ImageWithFallback/Index';
import './Styles.css';

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface Conteudo {
  id: number;
  titulo: string;
  tipo: 'video' | 'documento' | 'texto';
  url: string | null;
  corpo_md: string | null;
  ordem: number;
}

interface Modulo {
  id: number;
  titulo: string;
  descricao: string | null;
  ordem: number;
  conteudos: Conteudo[];
}

interface Trilha {
  id: number;
  titulo: string;
  tema: string | null;
  nivel: string | null;
  descricao: string | null;
  horas: number | null;
  imagem_url: string | null;
  modulos: Modulo[];
}

interface Progresso {
  trilha_id: number;
  percentual: number;
  concluida: boolean;
  conteudos_assistidos: number[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Extrai o embed URL de um link YouTube (vários formatos)
function youtubeEmbed(url: string): string | null {
  const patterns = [
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})/,
    /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return `https://www.youtube.com/embed/${m[1]}`;
  }
  return null;
}

// Converte link de visualização do Drive em link de prévia incorporável
function driveEmbed(url: string): string {
  const m = url.match(/\/file\/d\/([^/]+)\//);
  if (m) return `https://drive.google.com/file/d/${m[1]}/preview`;
  if (url.includes('/preview')) return url;
  return url;
}

const ICONS: Record<string, JSX.Element> = {
  video: <Play size={14} />,
  documento: <FileText size={14} />,
  texto: <BookOpen size={14} />,
};

// ─── Componente principal ────────────────────────────────────────────────────

export default function DetalhesCurso() {
  const { id } = useParams();

  const [curso, setCurso] = useState<Trilha | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [inscrito, setInscrito] = useState(false);
  const [inscrevendo, setInscrevendo] = useState(false);
  const [percentual, setPercentual] = useState(0);
  const [concluida, setConcluida] = useState(false);
  const [assistidos, setAssistidos] = useState<Set<number>>(new Set());

  // módulos abertos (accordion)
  const [modulosAbertos, setModulosAbertos] = useState<Set<number>>(new Set());

  // ─── Carga inicial ────────────────────────────────────────────────────────

  useEffect(() => {
    setCarregando(true);
    setAssistidos(new Set());
    setPercentual(0);
    setInscrito(false);

    Promise.all([
      api.get<Trilha>(`/trilhas/${id}`),
      api.get<Progresso[]>('/trilhas/meu-progresso').catch(() => ({ data: [] })),
    ])
      .then(([trilhaRes, progressoRes]) => {
        const t = trilhaRes.data;
        setCurso(t);

        // abre o primeiro módulo por padrão
        if (t.modulos.length > 0) {
          setModulosAbertos(new Set([t.modulos[0].id]));
        }

        const p = progressoRes.data.find((x) => String(x.trilha_id) === String(id));
        if (p) {
          setInscrito(true);
          setPercentual(p.percentual);
          setConcluida(p.concluida ?? false);
          setAssistidos(new Set(p.conteudos_assistidos ?? []));
        }
      })
      .catch(() => setCurso(null))
      .finally(() => setCarregando(false));
  }, [id]);

  // ─── Ações ────────────────────────────────────────────────────────────────

  const toggleModulo = useCallback((mid: number) => {
    setModulosAbertos((s) => {
      const next = new Set(s);
      next.has(mid) ? next.delete(mid) : next.add(mid);
      return next;
    });
  }, []);

  const inscrever = async () => {
    setInscrevendo(true);
    try {
      await api.put(`/trilhas/${id}/progresso`);
      setInscrito(true);
      toast.success('Inscrição realizada!');
    } catch {
      toast.error('Não foi possível concluir a inscrição.');
    } finally {
      setInscrevendo(false);
    }
  };

  const toggleConteudo = async (conteudoId: number) => {
    if (!inscrito) {
      toast('Inscreva-se na trilha para registrar seu progresso.');
      return;
    }

    const novoValor = !assistidos.has(conteudoId);

    // optimistic update
    setAssistidos((s) => {
      const next = new Set(s);
      novoValor ? next.add(conteudoId) : next.delete(conteudoId);
      return next;
    });

    try {
      const { data } = await api.put<{ percentual: number; concluida: boolean }>(
        `/trilhas/conteudos/${conteudoId}/progresso`,
        { assistido: novoValor }
      );
      setPercentual(data.percentual);
      setConcluida(data.concluida);
    } catch {
      // rollback
      setAssistidos((s) => {
        const next = new Set(s);
        novoValor ? next.delete(conteudoId) : next.add(conteudoId);
        return next;
      });
      toast.error('Erro ao salvar progresso.');
    }
  };

  // ─── Renderização de conteúdo ─────────────────────────────────────────────

  const renderConteudo = (c: Conteudo) => {
    if (c.tipo === 'video' && c.url) {
      const embed = youtubeEmbed(c.url);
      if (embed) {
        return (
          <div className="dc-video-wrapper">
            <iframe
              src={embed}
              title={c.titulo}
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          </div>
        );
      }
      return (
        <p className="dc-link-fallback">
          <a href={c.url} target="_blank" rel="noreferrer">Abrir vídeo ↗</a>
        </p>
      );
    }

    if (c.tipo === 'documento' && c.url) {
      return (
        <div className="dc-video-wrapper">
          <iframe src={driveEmbed(c.url)} title={c.titulo} allow="autoplay" />
        </div>
      );
    }

    if (c.tipo === 'texto' && c.corpo_md) {
      return (
        <div className="dc-md-body">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{c.corpo_md}</ReactMarkdown>
        </div>
      );
    }

    return null;
  };

  // ─── Guards ───────────────────────────────────────────────────────────────

  if (carregando) {
    return <div className="detalhes-container-DetalhesCurso dc-loading">Carregando trilha...</div>;
  }

  if (!curso) {
    return <div className="detalhes-container-DetalhesCurso">Trilha não encontrada.</div>;
  }

  const totalConteudos = curso.modulos.reduce((acc, m) => acc + m.conteudos.length, 0);

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="detalhes-container-DetalhesCurso">
      <Link to=".." className="btn-voltar-topo-DetalhesCurso">← Voltar para Trilhas</Link>

      <div className="detalhes-layout-DetalhesCurso">

        {/* ── Coluna principal ── */}
        <div className="coluna-principal-DetalhesCurso">

          {/* Banner */}
          <section className="banner-curso-DetalhesCurso">
            <div className="banner-img-DetalhesCurso">
              <ImageWithFallback src={curso.imagem_url} fallbackSrc={IMAGEM_PADRAO} alt={curso.titulo} />
            </div>
            <div className="banner-texto-DetalhesCurso">
              <div className="badges-DetalhesCurso">
                {curso.tema && <span className="badge-tema-DetalhesCurso">{curso.tema}</span>}
                {curso.nivel && <span className="badge-nivel-DetalhesCurso">{curso.nivel}</span>}
              </div>
              <h1>{curso.titulo}</h1>
              {curso.descricao && <p>{curso.descricao}</p>}
              <div className="meta-info-DetalhesCurso">
                <span><Clock3 size={16} /> {curso.horas ?? 0} h</span>
                <span><Layers3 size={16} /> {curso.modulos.length} módulos · {totalConteudos} conteúdos</span>
                <span><Award size={16} /> Certificado</span>
              </div>
            </div>
          </section>

          {/* Barra de progresso */}
          {inscrito && (
            <section className="progresso-trilha-DetalhesCurso">
              <div className="progresso-topo-DetalhesCurso">
                <span>{concluida ? 'Trilha concluída! 🎉' : 'Seu progresso'}</span>
                <strong>{percentual}%</strong>
              </div>
              <div className="dc-barra-bg">
                <div
                  className="dc-barra-fill"
                  style={{
                    width: `${percentual}%`,
                    background: concluida ? '#16a34a' : 'var(--cor-primaria)',
                  }}
                />
              </div>
            </section>
          )}

          {/* Módulos + conteúdos */}
          <section className="conteudo-lista-DetalhesCurso">
            <h2>Conteúdo do Curso</h2>

            {curso.modulos.length === 0 && (
              <p className="dc-vazio">Conteúdo em breve.</p>
            )}

            {curso.modulos.map((mod) => {
              const aberto = modulosAbertos.has(mod.id);
              const assistidosNoMod = mod.conteudos.filter((c) => assistidos.has(c.id)).length;
              const totalNoMod = mod.conteudos.length;

              return (
                <div key={mod.id} className="dc-modulo">
                  {/* Cabeçalho do módulo (accordion) */}
                  <button
                    type="button"
                    className="dc-modulo-header"
                    onClick={() => toggleModulo(mod.id)}
                  >
                    <span className="dc-modulo-titulo">{mod.titulo}</span>
                    <span className="dc-modulo-prog">
                      {assistidosNoMod}/{totalNoMod}
                    </span>
                    {aberto ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>

                  {/* Conteúdos do módulo */}
                  {aberto && (
                    <div className="dc-conteudos">
                      {mod.conteudos.map((c) => {
                        const feito = assistidos.has(c.id);
                        return (
                          <div key={c.id} className={`dc-conteudo${feito ? ' dc-conteudo-feito' : ''}`}>
                            {/* Linha de título + checkbox */}
                            <div className="dc-conteudo-linha">
                              <span className="dc-tipo-badge">
                                {ICONS[c.tipo]} {c.tipo}
                              </span>
                              <span className="dc-conteudo-titulo">{c.titulo}</span>
                              <button
                                type="button"
                                className={`dc-check-btn${feito ? ' checked' : ''}`}
                                onClick={() => toggleConteudo(c.id)}
                                title={feito ? 'Desmarcar' : 'Marcar como concluído'}
                              >
                                {feito
                                  ? <CheckCircle2 size={20} />
                                  : <Circle size={20} />}
                              </button>
                            </div>

                            {/* Corpo do conteúdo */}
                            <div className="dc-conteudo-corpo">
                              {renderConteudo(c)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </div>

        {/* ── Sidebar ── */}
        <aside className="coluna-sidebar-DetalhesCurso">
          <div className="card-info-extra-DetalhesCurso">
            <h3>Certificado de conclusão</h3>
            <p>Certificado garantido ao concluir todos os conteúdos da trilha.</p>

            {inscrito && (
              <div className="dc-sidebar-prog">
                <div className="progresso-topo-DetalhesCurso">
                  <span>Progresso</span>
                  <strong>{percentual}%</strong>
                </div>
                <div className="dc-barra-bg">
                  <div
                    className="dc-barra-fill"
                    style={{
                      width: `${percentual}%`,
                      background: concluida ? '#16a34a' : 'var(--cor-primaria)',
                    }}
                  />
                </div>
                <p className="dc-sidebar-stats">
                  {assistidos.size} de {totalConteudos} conteúdos concluídos
                </p>
              </div>
            )}
          </div>

          {!inscrito ? (
            <button
              className="btn-inscrever-DetalhesCurso"
              onClick={inscrever}
              disabled={inscrevendo}
            >
              {inscrevendo ? 'Inscrevendo...' : 'Inscreva-se agora'}
            </button>
          ) : (
            <button className="btn-inscrever-DetalhesCurso btn-inscrito" disabled>
              {concluida ? 'Trilha concluída ✓' : 'Inscrito — continue estudando'}
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
