import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Trophy, Clock, Layers3, PlayCircle, ChevronRight, BookOpen, GraduationCap,
} from 'lucide-react';
import api from '../../../services/api';
import GradientImageCard from '../../../components/GradientImageCard/Index';
import './Styles.css';

// ─── Tipos ────────────────────────────────────────────────────────────────────

type Tab = 'todas' | 'minhas' | 'andamento' | 'concluidas';

interface Trilha {
  id: number;
  titulo: string;
  tema: string | null;
  nivel: string | null;
  horas: number | null;
  imagem_url: string | null;
}

interface Progresso {
  trilha_id: number;
  percentual: number;
  concluida: boolean;
}

interface TrilhaCard extends Trilha {
  progresso: Progresso | null;
}

// ─── Helpers visuais ─────────────────────────────────────────────────────────

const NIVEL_COR: Record<string, string> = {
  Iniciante: '#22c55e',
  Intermediário: '#f59e0b',
  Avançado: '#ef4444',
};

function statusInfo(p: Progresso | null): { label: string; cor: string } | null {
  if (!p) return null;
  if (p.concluida) return { label: 'Concluída ✓', cor: '#16a34a' };
  if (p.percentual > 0) return { label: 'Em andamento', cor: '#f59e0b' };
  return { label: 'Inscrito', cor: 'var(--cor-primaria)' };
}

function ctaLabel(p: Progresso | null): string {
  if (!p) return 'Começar';
  if (p.concluida) return 'Revisar';
  return 'Continuar';
}

// ─── Componente ───────────────────────────────────────────────────────────────

const TABS: { key: Tab; label: string }[] = [
  { key: 'todas', label: 'Todas as trilhas' },
  { key: 'minhas', label: 'Minhas trilhas' },
  { key: 'andamento', label: 'Em andamento' },
  { key: 'concluidas', label: 'Concluídas' },
];

export default function Trilhasdecursos() {
  const navigate = useNavigate();

  const [todas, setTodas] = useState<Trilha[]>([]);
  const [progressos, setProgressos] = useState<Progresso[]>([]);
  const [carregando, setCarregando] = useState(true);

  const [tab, setTab] = useState<Tab>('todas');
  const [busca, setBusca] = useState('');
  const [filtroNivel, setFiltroNivel] = useState('');
  const [filtroTema, setFiltroTema] = useState('');

  // ─── Carga ──────────────────────────────────────────────────────────────

  useEffect(() => {
    setCarregando(true);
    Promise.all([
      api.get<Trilha[]>('/trilhas'),
      api.get<Progresso[]>('/trilhas/meu-progresso').catch(() => ({ data: [] as Progresso[] })),
    ])
      .then(([t, p]) => {
        setTodas(t.data);
        setProgressos(p.data);
      })
      .finally(() => setCarregando(false));
  }, []);

  // ─── Derivações ──────────────────────────────────────────────────────────

  const progressoMap = useMemo(
    () => new Map(progressos.map((p) => [p.trilha_id, p])),
    [progressos]
  );

  const todasComP = useMemo<TrilhaCard[]>(
    () => todas.map((t) => ({ ...t, progresso: progressoMap.get(t.id) ?? null })),
    [todas, progressoMap]
  );

  const minhas     = useMemo(() => todasComP.filter((t) => t.progresso !== null), [todasComP]);
  const emAndamento = useMemo(() => minhas.filter((t) => !t.progresso!.concluida), [minhas]);
  const concluidas  = useMemo(() => minhas.filter((t) => t.progresso!.concluida), [minhas]);

  // trilha "continue de onde parou" — inscrita, em progresso, percentual > 0
  const continuar = useMemo(
    () => emAndamento.find((t) => t.progresso!.percentual > 0) ?? null,
    [emAndamento]
  );

  // valores únicos para dropdowns
  const temas  = useMemo(() => [...new Set(todas.map((t) => t.tema).filter(Boolean))] as string[], [todas]);
  const niveis = useMemo(() => [...new Set(todas.map((t) => t.nivel).filter(Boolean))] as string[], [todas]);

  // contagens por tab
  const counts: Record<Tab, number> = useMemo(() => ({
    todas:      todasComP.length,
    minhas:     minhas.length,
    andamento:  emAndamento.length,
    concluidas: concluidas.length,
  }), [todasComP, minhas, emAndamento, concluidas]);

  // lista filtrada da tab ativa
  const lista = useMemo(() => {
    let base: TrilhaCard[];
    if (tab === 'minhas')     base = minhas;
    else if (tab === 'andamento') base = emAndamento;
    else if (tab === 'concluidas') base = concluidas;
    else base = todasComP;

    if (busca.trim()) {
      const q = busca.toLowerCase();
      base = base.filter((t) =>
        t.titulo.toLowerCase().includes(q) || (t.tema ?? '').toLowerCase().includes(q)
      );
    }
    if (filtroNivel) base = base.filter((t) => t.nivel === filtroNivel);
    if (filtroTema)  base = base.filter((t) => t.tema === filtroTema);

    return base;
  }, [tab, todasComP, minhas, emAndamento, concluidas, busca, filtroNivel, filtroTema]);

  // ─── Render ──────────────────────────────────────────────────────────────

  if (carregando) {
    return (
      <div className="tl-page">
        <div className="tl-loading">Carregando trilhas...</div>
      </div>
    );
  }

  return (
    <div className="tl-page">

      {/* ── Header ── */}
      <div className="tl-header">
        <div>
          <h1 className="tl-titulo">Trilhas de Cursos</h1>
          <p className="tl-subtitulo">Explore, comece e acompanhe seu progresso</p>
        </div>
        <div className="tl-busca-wrap">
          <Search size={16} className="tl-busca-icon" />
          <input
            className="tl-busca"
            type="text"
            placeholder="Buscar trilha..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
      </div>

      {/* ── Banner "Continue de onde parou" ── */}
      {continuar && (
        <div className="tl-banner-continuar" onClick={() => navigate(String(continuar.id))}>
          <GradientImageCard
            src={continuar.imagem_url}
            titulo={continuar.titulo}
            className="tl-banner-img"
          />
          <div className="tl-banner-body">
            <span className="tl-banner-label">Continue de onde parou</span>
            <p className="tl-banner-titulo">{continuar.titulo}</p>
            <div className="tl-banner-meta">
              {continuar.tema && <span>{continuar.tema}</span>}
              {continuar.nivel && <span>{continuar.nivel}</span>}
            </div>
            <div className="tl-banner-prog-wrap">
              <div className="tl-barra-bg">
                <div
                  className="tl-barra-fill"
                  style={{ width: `${continuar.progresso!.percentual}%` }}
                />
              </div>
              <span className="tl-banner-pct">{continuar.progresso!.percentual}%</span>
            </div>
          </div>
          <button className="tl-banner-btn">
            Continuar <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="tl-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`tl-tab${tab === t.key ? ' active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
            <span className="tl-tab-count">{counts[t.key]}</span>
          </button>
        ))}
      </div>

      {/* ── Filtros secundários ── */}
      <div className="tl-filtros">
        <select
          className="tl-select"
          value={filtroNivel}
          onChange={(e) => setFiltroNivel(e.target.value)}
        >
          <option value="">Nível: todos</option>
          {niveis.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>

        <select
          className="tl-select"
          value={filtroTema}
          onChange={(e) => setFiltroTema(e.target.value)}
        >
          <option value="">Tema: todos</option>
          {temas.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>

        {(filtroNivel || filtroTema || busca) && (
          <button
            className="tl-limpar"
            onClick={() => { setFiltroNivel(''); setFiltroTema(''); setBusca(''); }}
          >
            Limpar filtros
          </button>
        )}

        <span className="tl-count-texto">
          {lista.length} trilha{lista.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* ── Grid de cards ── */}
      {lista.length === 0 ? (
        <div className="tl-vazio">
          <GraduationCap size={48} strokeWidth={1.2} />
          <p>
            {tab === 'todas'
              ? 'Nenhuma trilha disponível no momento.'
              : tab === 'minhas'
              ? 'Você ainda não se inscreveu em nenhuma trilha.'
              : tab === 'andamento'
              ? 'Nenhuma trilha em andamento.'
              : 'Você ainda não concluiu nenhuma trilha.'}
          </p>
          {tab !== 'todas' && (
            <button className="tl-vazio-btn" onClick={() => setTab('todas')}>
              Ver todas as trilhas
            </button>
          )}
        </div>
      ) : (
        <div className="tl-grid">
          {lista.map((t) => {
            const p = t.progresso;
            const st = statusInfo(p);
            const concluida = p?.concluida ?? false;
            const pct = p?.percentual ?? 0;

            return (
              <article
                key={t.id}
                className={`tl-card${concluida ? ' tl-card-concluida' : ''}`}
                onClick={() => navigate(String(t.id))}
              >
                {/* Imagem */}
                <GradientImageCard
                  src={t.imagem_url}
                  titulo={t.titulo}
                  className="tl-card-img"
                >
                  {t.tema && (
                    <span className="tl-card-tema">{t.tema}</span>
                  )}

                  {st && (
                    <span
                      className="tl-card-status"
                      style={{ background: st.cor }}
                    >
                      {concluida && <Trophy size={11} />} {st.label}
                    </span>
                  )}
                </GradientImageCard>

                {/* Corpo */}
                <div className="tl-card-body">
                  <h3 className="tl-card-titulo">{t.titulo}</h3>

                  <div className="tl-card-meta">
                    {t.nivel && (
                      <span
                        className="tl-card-nivel"
                        style={{ color: NIVEL_COR[t.nivel] ?? '#888' }}
                      >
                        {t.nivel}
                      </span>
                    )}
                    <span className="tl-card-horas">
                      <Clock size={13} /> {t.horas ?? 0}h
                    </span>
                  </div>

                  {/* Barra de progresso (só se inscrito) */}
                  {p && (
                    <div className="tl-card-prog">
                      <div className="tl-barra-bg">
                        <div
                          className="tl-barra-fill"
                          style={{
                            width: `${pct}%`,
                            background: concluida ? '#16a34a' : 'var(--cor-primaria)',
                          }}
                        />
                      </div>
                      <span className="tl-card-pct">{pct}%</span>
                    </div>
                  )}

                  <button className="tl-card-btn">
                    {p ? (
                      concluida ? <><Trophy size={14} /> {ctaLabel(p)}</> : <><PlayCircle size={14} /> {ctaLabel(p)}</>
                    ) : (
                      <><BookOpen size={14} /> {ctaLabel(p)}</>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
