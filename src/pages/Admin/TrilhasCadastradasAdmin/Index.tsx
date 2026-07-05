import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Pencil, Trash2, Clock, ToggleLeft, ToggleRight, GraduationCap } from 'lucide-react';
import api from '../../../services/api';
import GradientImageCard from '../../../components/GradientImageCard/Index';
import './Styles.css';

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface Trilha {
  id: number;
  titulo: string;
  tema: string | null;
  nivel: string | null;
  horas: number | null;
  ativo: boolean;
  imagem_url: string | null;
}

type Tab = 'todas' | 'ativas' | 'inativas';

const NIVEL_COR: Record<string, string> = {
  Iniciante: '#22c55e',
  Intermediário: '#f59e0b',
  Avançado: '#ef4444',
};

const TABS: { key: Tab; label: string }[] = [
  { key: 'todas', label: 'Todas' },
  { key: 'ativas', label: 'Ativas' },
  { key: 'inativas', label: 'Inativas' },
];

// ─── Componente ───────────────────────────────────────────────────────────────

export default function TrilhasCadastradasAdmin() {
  const navigate = useNavigate();
  const [trilhas, setTrilhas] = useState<Trilha[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [tab, setTab] = useState<Tab>('todas');
  const [busca, setBusca] = useState('');
  const [filtroNivel, setFiltroNivel] = useState('');
  const [filtroTema, setFiltroTema] = useState('');

  const carregar = () => {
    setCarregando(true);
    api.get<Trilha[]>('/trilhas/admin')
      .then((res) => setTrilhas(res.data))
      .catch(() => setTrilhas([]))
      .finally(() => setCarregando(false));
  };

  useEffect(() => { carregar(); }, []);

  const toggleStatus = async (t: Trilha) => {
    try {
      await api.put(`/trilhas/${t.id}`, { ativo: !t.ativo });
      carregar();
    } catch {
      alert('Não foi possível atualizar a trilha.');
    }
  };

  const excluir = async (id: number, titulo: string) => {
    if (!confirm(`Excluir "${titulo}"? Esta ação não pode ser desfeita.`)) return;
    try {
      await api.delete(`/trilhas/${id}`);
      carregar();
    } catch {
      alert('Não foi possível excluir a trilha.');
    }
  };

  // ─── Derivações ────────────────────────────────────────────────────────────

  const ativas   = useMemo(() => trilhas.filter((t) => t.ativo), [trilhas]);
  const inativas = useMemo(() => trilhas.filter((t) => !t.ativo), [trilhas]);

  const temas  = useMemo(() => [...new Set(trilhas.map((t) => t.tema).filter(Boolean))] as string[], [trilhas]);
  const niveis = useMemo(() => [...new Set(trilhas.map((t) => t.nivel).filter(Boolean))] as string[], [trilhas]);

  const counts: Record<Tab, number> = {
    todas:    trilhas.length,
    ativas:   ativas.length,
    inativas: inativas.length,
  };

  const lista = useMemo(() => {
    let base = tab === 'ativas' ? ativas : tab === 'inativas' ? inativas : trilhas;

    if (busca.trim()) {
      const q = busca.toLowerCase();
      base = base.filter((t) => t.titulo.toLowerCase().includes(q) || (t.tema ?? '').toLowerCase().includes(q));
    }
    if (filtroNivel) base = base.filter((t) => t.nivel === filtroNivel);
    if (filtroTema)  base = base.filter((t) => t.tema === filtroTema);

    return base;
  }, [tab, trilhas, ativas, inativas, busca, filtroNivel, filtroTema]);

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="ta-page">

      {/* Header */}
      <div className="ta-header">
        <div>
          <h1 className="ta-titulo">Trilhas Cadastradas</h1>
          <p className="ta-subtitulo">Gerencie e publique trilhas de cursos para os egressos</p>
        </div>
        <div className="ta-header-acoes">
          <div className="ta-busca-wrap">
            <Search size={15} className="ta-busca-icon" />
            <input
              className="ta-busca"
              type="text"
              placeholder="Buscar trilha..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
          <button className="ta-btn-nova" onClick={() => navigate('../cadastrar-trilhas')}>
            <Plus size={16} /> Nova trilha
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="ta-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`ta-tab${tab === t.key ? ' active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
            <span className="ta-tab-count">{counts[t.key]}</span>
          </button>
        ))}
      </div>

      {/* Filtros secundários */}
      <div className="ta-filtros">
        <select className="ta-select" value={filtroNivel} onChange={(e) => setFiltroNivel(e.target.value)}>
          <option value="">Nível: todos</option>
          {niveis.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <select className="ta-select" value={filtroTema} onChange={(e) => setFiltroTema(e.target.value)}>
          <option value="">Tema: todos</option>
          {temas.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {(filtroNivel || filtroTema || busca) && (
          <button className="ta-limpar" onClick={() => { setFiltroNivel(''); setFiltroTema(''); setBusca(''); }}>
            Limpar filtros
          </button>
        )}
        <span className="ta-count-texto">{lista.length} trilha{lista.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Grid */}
      {carregando ? (
        <div className="ta-loading">Carregando...</div>
      ) : lista.length === 0 ? (
        <div className="ta-vazio">
          <GraduationCap size={48} strokeWidth={1.2} />
          <p>Nenhuma trilha encontrada.</p>
          <button className="ta-vazio-btn" onClick={() => navigate('../cadastrar-trilhas')}>
            <Plus size={14} /> Criar primeira trilha
          </button>
        </div>
      ) : (
        <div className="ta-grid">
          {lista.map((t) => (
            <article key={t.id} className={`ta-card${!t.ativo ? ' ta-card-inativa' : ''}`}>

              {/* Imagem / placeholder */}
              <GradientImageCard
                src={t.imagem_url}
                titulo={t.titulo}
                className="ta-card-img"
              >
                {t.tema && <span className="ta-card-tema">{t.tema}</span>}

                <span className={`ta-card-status ${t.ativo ? 'ativa' : 'inativa'}`}>
                  {t.ativo ? 'Ativa' : 'Inativa'}
                </span>
              </GradientImageCard>

              {/* Corpo */}
              <div className="ta-card-body">
                <h3 className="ta-card-titulo">{t.titulo}</h3>

                <div className="ta-card-meta">
                  {t.nivel && (
                    <span className="ta-card-nivel" style={{ color: NIVEL_COR[t.nivel] ?? '#888' }}>
                      {t.nivel}
                    </span>
                  )}
                  <span className="ta-card-horas">
                    <Clock size={12} /> {t.horas ?? 0}h
                  </span>
                </div>

                {/* Ações */}
                <div className="ta-acoes">
                  <button
                    className="ta-btn-editar"
                    onClick={() => navigate(`../editar-trilha/${t.id}`)}
                    title="Editar"
                  >
                    <Pencil size={14} /> Editar
                  </button>

                  <button
                    className={`ta-btn-toggle ${t.ativo ? 'inativar' : 'ativar'}`}
                    onClick={() => toggleStatus(t)}
                    title={t.ativo ? 'Inativar' : 'Ativar'}
                  >
                    {t.ativo ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                    {t.ativo ? 'Inativar' : 'Ativar'}
                  </button>

                  <button
                    className="ta-btn-excluir"
                    onClick={() => excluir(t.id, t.titulo)}
                    title="Excluir"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
