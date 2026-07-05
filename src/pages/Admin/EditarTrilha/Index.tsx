import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MDEditor from '@uiw/react-md-editor';
import '@uiw/react-md-editor/markdown-editor.css';
import '@uiw/react-markdown-preview/markdown.css';
import { ChevronUp, ChevronDown, Plus, Trash2, GripVertical } from 'lucide-react';
import api from '../../../services/api';
import '../CadastrarTrilhasCursos/Styles.css';

// ─── Tipos ───────────────────────────────────────────────────────────────────

type Tipo = 'video' | 'documento' | 'texto';

interface ConteudoForm {
  _key: string;
  titulo: string;
  tipo: Tipo;
  url: string;
  corpo_md: string;
}

interface ModuloForm {
  _key: string;
  titulo: string;
  descricao: string;
  conteudos: ConteudoForm[];
}

interface TrilhaForm {
  titulo: string;
  tema: string;
  nivel: string;
  horas: string;
  imagem_url: string;
  descricao: string;
  ativo: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const uid = () => Math.random().toString(36).slice(2);

const novoConteudo = (): ConteudoForm => ({
  _key: uid(), titulo: '', tipo: 'video', url: '', corpo_md: '',
});

const novoModulo = (): ModuloForm => ({
  _key: uid(), titulo: '', descricao: '', conteudos: [novoConteudo()],
});

function mover<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

// ─── Componente ───────────────────────────────────────────────────────────────

export default function EditarTrilha() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState<TrilhaForm>({
    titulo: '', tema: '', nivel: 'Iniciante',
    horas: '', imagem_url: '', descricao: '', ativo: true,
  });

  const [modulos, setModulos] = useState<ModuloForm[]>([novoModulo()]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  // ─── Carregar dados existentes ────────────────────────────────────────────

  useEffect(() => {
    if (!id) return;
    api.get(`/trilhas/${id}`)
      .then((res) => {
        const t = res.data;
        setForm({
          titulo: t.titulo ?? '',
          tema: t.tema ?? '',
          nivel: t.nivel ?? 'Iniciante',
          horas: t.horas != null ? String(t.horas) : '',
          imagem_url: t.imagem_url ?? '',
          descricao: t.descricao ?? '',
          ativo: t.ativo ?? true,
        });

        setModulos(
          (t.modulos ?? []).map((m: any) => ({
            _key: uid(),
            titulo: m.titulo ?? '',
            descricao: m.descricao ?? '',
            conteudos: (m.conteudos ?? []).map((c: any) => ({
              _key: uid(),
              titulo: c.titulo ?? '',
              tipo: c.tipo ?? 'video',
              url: c.url ?? '',
              corpo_md: c.corpo_md ?? '',
            })),
          }))
        );
      })
      .catch(() => alert('Não foi possível carregar a trilha.'))
      .finally(() => setCarregando(false));
  }, [id]);

  // ─── Handlers de campo ────────────────────────────────────────────────────

  const setField = (k: keyof TrilhaForm, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  // Converte a imagem em base64 para enviar junto com a trilha.
  function handleImagem(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setField('imagem_url', reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  const addModulo = () => setModulos((m) => [...m, novoModulo()]);
  const removeModulo = (i: number) => setModulos((m) => m.filter((_, idx) => idx !== i));
  const moveModulo = (i: number, dir: -1 | 1) => setModulos((m) => mover(m, i, dir));
  const setModuloField = (i: number, k: 'titulo' | 'descricao', v: string) =>
    setModulos((m) => m.map((mod, idx) => (idx === i ? { ...mod, [k]: v } : mod)));

  const addConteudo = (mi: number) =>
    setModulos((m) => m.map((mod, i) =>
      i === mi ? { ...mod, conteudos: [...mod.conteudos, novoConteudo()] } : mod));

  const removeConteudo = (mi: number, ci: number) =>
    setModulos((m) => m.map((mod, i) =>
      i === mi ? { ...mod, conteudos: mod.conteudos.filter((_, j) => j !== ci) } : mod));

  const moveConteudo = (mi: number, ci: number, dir: -1 | 1) =>
    setModulos((m) => m.map((mod, i) =>
      i === mi ? { ...mod, conteudos: mover(mod.conteudos, ci, dir) } : mod));

  const setConteudoField = useCallback(
    (mi: number, ci: number, k: keyof ConteudoForm, v: string) =>
      setModulos((m) => m.map((mod, i) =>
        i === mi
          ? { ...mod, conteudos: mod.conteudos.map((c, j) => j === ci ? { ...c, [k]: v } : c) }
          : mod)),
    []
  );

  // ─── Submit ───────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.titulo.trim()) { alert('Informe o título da trilha.'); return; }

    for (const [mi, mod] of modulos.entries()) {
      if (!mod.titulo.trim()) { alert(`Módulo ${mi + 1}: informe o título.`); return; }
      for (const [ci, c] of mod.conteudos.entries()) {
        if (!c.titulo.trim()) { alert(`Módulo ${mi + 1} · Conteúdo ${ci + 1}: informe o título.`); return; }
        if ((c.tipo === 'video' || c.tipo === 'documento') && !c.url.trim()) {
          alert(`Módulo ${mi + 1} · Conteúdo ${ci + 1}: informe a URL.`); return;
        }
        if (c.tipo === 'texto' && !c.corpo_md.trim()) {
          alert(`Módulo ${mi + 1} · Conteúdo ${ci + 1}: escreva o texto.`); return;
        }
      }
    }

    setSalvando(true);
    setSucesso(false);

    try {
      await api.put(`/trilhas/${id}`, {
        titulo: form.titulo.trim(),
        tema: form.tema.trim() || null,
        nivel: form.nivel,
        horas: form.horas ? Number(form.horas) : null,
        imagem_url: form.imagem_url.trim() || null,
        descricao: form.descricao.trim() || null,
        ativo: form.ativo,
        modulos: modulos.map((mod, mi) => ({
          titulo: mod.titulo.trim(),
          descricao: mod.descricao.trim() || null,
          ordem: mi,
          conteudos: mod.conteudos.map((c, ci) => ({
            titulo: c.titulo.trim(),
            tipo: c.tipo,
            url: c.url.trim() || null,
            corpo_md: c.corpo_md.trim() || null,
            ordem: ci,
          })),
        })),
      });

      setSucesso(true);
      setTimeout(() => {
        setSucesso(false);
        navigate('../trilhasAdmin-cadastradas');
      }, 1800);
    } catch (err: any) {
      alert(err?.response?.data?.error ?? 'Não foi possível salvar as alterações.');
    } finally {
      setSalvando(false);
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  if (carregando) {
    return <div className="ct-page" style={{ color: '#888', padding: 32 }}>Carregando trilha...</div>;
  }

  return (
    <section className="ct-page">
      <header className="ct-header">
        <div>
          <h1>Editar Trilha</h1>
          <p className="ct-subtitle">Altere os dados, módulos e conteúdos da trilha</p>
        </div>
        <button
          type="button"
          style={{ background: 'none', border: 'none', color: 'var(--cor-primaria)', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}
          onClick={() => navigate('../trilhasAdmin-cadastradas')}
        >
          ← Voltar para lista
        </button>
      </header>

      <form className="ct-form" onSubmit={handleSubmit}>

        {/* ── Dados da trilha ── */}
        <div className="ct-section-card">
          <h2 className="ct-section-title">Dados da trilha</h2>

          <div className="ct-row-2">
            <div className="ct-field">
              <label>Título <span className="ct-required">*</span></label>
              <input type="text" placeholder="Ex: Desenvolvimento Web com React"
                value={form.titulo} onChange={(e) => setField('titulo', e.target.value)} />
            </div>
            <div className="ct-field">
              <label>Tema</label>
              <input type="text" placeholder="Ex: Programação, Administração..."
                value={form.tema} onChange={(e) => setField('tema', e.target.value)} />
            </div>
          </div>

          <div className="ct-row-3">
            <div className="ct-field">
              <label>Nível</label>
              <select value={form.nivel} onChange={(e) => setField('nivel', e.target.value)}>
                <option value="Iniciante">Iniciante</option>
                <option value="Intermediário">Intermediário</option>
                <option value="Avançado">Avançado</option>
              </select>
            </div>
            <div className="ct-field">
              <label>Carga horária (h)</label>
              <input type="number" min="1" placeholder="Ex: 20"
                value={form.horas} onChange={(e) => setField('horas', e.target.value)} />
            </div>
            <div className="ct-field">
              <label>Imagem de capa</label>
              <input type="file" accept="image/*" onChange={handleImagem} />
              {form.imagem_url && (
                <img src={form.imagem_url} alt="Prévia da capa" className="ct-preview-imagem" />
              )}
            </div>
          </div>

          <div className="ct-field">
            <label>Descrição</label>
            <textarea rows={3} placeholder="Descreva o objetivo da trilha..."
              value={form.descricao} onChange={(e) => setField('descricao', e.target.value)} />
          </div>

          <div className="ct-field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <input
              type="checkbox"
              id="ativo-chk"
              checked={form.ativo}
              onChange={(e) => setField('ativo', e.target.checked)}
              style={{ width: 16, height: 16, cursor: 'pointer' }}
            />
            <label htmlFor="ativo-chk" style={{ cursor: 'pointer', marginBottom: 0 }}>
              Trilha ativa (visível para alunos)
            </label>
          </div>
        </div>

        {/* ── Módulos ── */}
        <div className="ct-section-card">
          <div className="ct-section-head">
            <h2 className="ct-section-title">Módulos</h2>
            <button type="button" className="ct-btn-add-mod" onClick={addModulo}>
              <Plus size={16} /> Adicionar módulo
            </button>
          </div>

          {modulos.map((mod, mi) => (
            <div key={mod._key} className="ct-modulo">
              <div className="ct-modulo-header">
                <GripVertical size={18} className="ct-grip" />
                <span className="ct-modulo-num">Módulo {mi + 1}</span>
                <div className="ct-ordem-btns">
                  <button type="button" onClick={() => moveModulo(mi, -1)} disabled={mi === 0}><ChevronUp size={16} /></button>
                  <button type="button" onClick={() => moveModulo(mi, 1)} disabled={mi === modulos.length - 1}><ChevronDown size={16} /></button>
                </div>
                {modulos.length > 1 && (
                  <button type="button" className="ct-btn-remove" onClick={() => removeModulo(mi)}><Trash2 size={15} /></button>
                )}
              </div>

              <div className="ct-row-2">
                <div className="ct-field">
                  <label>Título do módulo <span className="ct-required">*</span></label>
                  <input type="text" placeholder="Ex: Introdução ao HTML"
                    value={mod.titulo} onChange={(e) => setModuloField(mi, 'titulo', e.target.value)} />
                </div>
                <div className="ct-field">
                  <label>Descrição (opcional)</label>
                  <input type="text" placeholder="Breve descrição do módulo"
                    value={mod.descricao} onChange={(e) => setModuloField(mi, 'descricao', e.target.value)} />
                </div>
              </div>

              {/* Conteúdos */}
              <div className="ct-conteudos">
                <p className="ct-conteudos-label">Conteúdos</p>

                {mod.conteudos.map((c, ci) => (
                  <div key={c._key} className="ct-conteudo">
                    <div className="ct-conteudo-top">
                      <span className="ct-conteudo-num">#{ci + 1}</span>
                      <div className="ct-ordem-btns">
                        <button type="button" onClick={() => moveConteudo(mi, ci, -1)} disabled={ci === 0}><ChevronUp size={14} /></button>
                        <button type="button" onClick={() => moveConteudo(mi, ci, 1)} disabled={ci === mod.conteudos.length - 1}><ChevronDown size={14} /></button>
                      </div>
                      {mod.conteudos.length > 1 && (
                        <button type="button" className="ct-btn-remove sm" onClick={() => removeConteudo(mi, ci)}><Trash2 size={13} /></button>
                      )}
                    </div>

                    <div className="ct-row-2">
                      <div className="ct-field">
                        <label>Título <span className="ct-required">*</span></label>
                        <input type="text" placeholder="Ex: O que é HTML?"
                          value={c.titulo} onChange={(e) => setConteudoField(mi, ci, 'titulo', e.target.value)} />
                      </div>
                      <div className="ct-field">
                        <label>Tipo</label>
                        <select value={c.tipo} onChange={(e) => setConteudoField(mi, ci, 'tipo', e.target.value as Tipo)}>
                          <option value="video">Vídeo (YouTube)</option>
                          <option value="documento">Documento (Google Drive)</option>
                          <option value="texto">Texto (Markdown)</option>
                        </select>
                      </div>
                    </div>

                    {(c.tipo === 'video' || c.tipo === 'documento') && (
                      <div className="ct-field">
                        <label>
                          {c.tipo === 'video' ? 'URL do vídeo (YouTube)' : 'URL do documento (Google Drive)'}
                          <span className="ct-required"> *</span>
                        </label>
                        <input type="url"
                          placeholder={c.tipo === 'video' ? 'https://www.youtube.com/watch?v=...' : 'https://drive.google.com/file/d/.../view'}
                          value={c.url} onChange={(e) => setConteudoField(mi, ci, 'url', e.target.value)} />
                      </div>
                    )}

                    {c.tipo === 'texto' && (
                      <div className="ct-field">
                        <label>Conteúdo em Markdown <span className="ct-required">*</span></label>
                        <div data-color-mode="light" className="ct-md-editor">
                          <MDEditor
                            value={c.corpo_md}
                            onChange={(v) => setConteudoField(mi, ci, 'corpo_md', v ?? '')}
                            height={260}
                            preview="live"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                <button type="button" className="ct-btn-add-cont" onClick={() => addConteudo(mi)}>
                  <Plus size={14} /> Adicionar conteúdo
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ── Ações ── */}
        {sucesso && (
          <div className="ct-sucesso">Trilha atualizada com sucesso! Redirecionando...</div>
        )}

        <div className="ct-actions">
          <button
            type="button"
            style={{ marginRight: 12, padding: '13px 24px', background: '#f0f0f0', border: 'none', borderRadius: 9, fontSize: 15, fontWeight: 600, cursor: 'pointer' }}
            onClick={() => navigate('../trilhasAdmin-cadastradas')}
          >
            Cancelar
          </button>
          <button type="submit" className="ct-btn-submit" disabled={salvando}>
            {salvando ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </div>

      </form>
    </section>
  );
}
