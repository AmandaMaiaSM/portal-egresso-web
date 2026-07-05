import { useState, useEffect } from "react";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../../services/api";
import Paginacao from "../../../components/Paginacao/Index";
import BuscadePesquisa from "../../../components/BuscadePesquisa/Index";
import { useConfirm } from "../../../components/ConfirmDialog/Index";
import type { Paginado } from "../../../types/paginacao";
import "./Styles.css";

const POR_PAGINA = 6;

interface Noticia {
  id: number;
  tag: string | null;
  imagem_url: string | null;
  titulo: string;
  conteudo: string;
  resumo: string | null;
  link_externo: string | null;
  status: "rascunho" | "publicado" | "arquivado";
}

export default function CentralNoticias() {
  const confirmar = useConfirm();
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [preview, setPreview] = useState("");

  // busca + paginação server-side
  const [busca, setBusca] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [refresh, setRefresh] = useState(0);

  const [form, setForm] = useState({
    tag: "",
    imagem_url: "",
    titulo: "",
    resumo: "",
    conteudo: "",
    link_externo: "",
  });

  // Carrega as notícias (rota admin, inclui rascunhos/arquivadas) com
  // busca e paginação no servidor.
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(POR_PAGINA));
    if (busca) params.set("q", busca);

    api
      .get<Paginado<Noticia>>(`/noticias/admin?${params.toString()}`)
      .then((res) => {
        setNoticias(res.data.data);
        setTotalPages(res.data.totalPages);
        setTotal(res.data.total);
      })
      .catch(() => {
        setNoticias([]);
        setTotalPages(1);
        setTotal(0);
      });
  }, [page, busca, refresh]);

  const recarregar = () => setRefresh((r) => r + 1);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Converte a imagem em base64 para enviar junto da notícia.
  function handleImagem(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setPreview(base64);
      setForm({ ...form, imagem_url: base64 });
    };
    reader.readAsDataURL(file);
  }

  // Cria a notícia (nasce como rascunho).
  async function adicionarNoticia(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post("/noticias", {
        titulo: form.titulo,
        // o backend exige "conteudo"; usamos o resumo como fallback
        conteudo: form.conteudo || form.resumo,
        resumo: form.resumo,
        tag: form.tag,
        imagem_url: form.imagem_url,
        link_externo: form.link_externo,
        status: "rascunho",
      });
      setForm({ tag: "", imagem_url: "", titulo: "", resumo: "", conteudo: "", link_externo: "" });
      setPreview("");
      recarregar();
      toast.success("Notícia salva como rascunho.");
    } catch {
      toast.error("Não foi possível salvar a notícia.");
    }
  }

  // Altera o status (publicar/arquivar).
  async function mudarStatus(id: number, status: Noticia["status"]) {
    try {
      await api.put(`/noticias/${id}`, { status });
      recarregar();
      toast.success(status === "publicado" ? "Notícia publicada." : "Notícia arquivada.");
    } catch {
      toast.error("Não foi possível atualizar a notícia.");
    }
  }

  async function removerNoticia(id: number) {
    const ok = await confirmar({
      titulo: "Excluir notícia",
      mensagem: "Excluir esta notícia permanentemente?",
      confirmar: "Excluir",
      perigo: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/noticias/${id}`);
      recarregar();
      toast.success("Notícia excluída.");
    } catch {
      toast.error("Não foi possível excluir a notícia.");
    }
  }

  return (
    <main className="dashboard-grid-noticias">
      <header className="dashboard-header-noticias">
        <div>
          <h1>Central de Notícias</h1>
          <p>Gerencie as notícias exibidas no portal</p>
        </div>
      </header>

      <section className="main-content-noticias">
        {/* FORMULÁRIO */}
        <div className="card-container-noticias">
          <h3>Cadastrar Notícia</h3>

          <form className="form-noticia" onSubmit={adicionarNoticia}>
            <input
              type="text"
              name="tag"
              placeholder="Tag da notícia"
              value={form.tag}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="titulo"
              placeholder="Título da notícia"
              value={form.titulo}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="link_externo"
              placeholder="Link da publicação (opcional)"
              value={form.link_externo}
              onChange={handleChange}
            />

            <div className="campo-imagem">
              <label>Imagem da notícia</label>
              <input type="file" accept="image/*" onChange={handleImagem} />
              {preview && (
                <img src={preview} alt="preview" className="preview-imagem" />
              )}
            </div>

            <textarea
              name="resumo"
              placeholder="Resumo da notícia"
              value={form.resumo}
              onChange={handleChange}
              required
            />

            <textarea
              name="conteudo"
              placeholder="Conteúdo completo da notícia"
              value={form.conteudo}
              onChange={handleChange}
              rows={5}
            />

            <button className="btn-primario">Salvar Notícia</button>
          </form>
        </div>

        {/* LISTA */}
        <div className="card-container-noticias">
          <h3>Notícias Cadastradas</h3>

          <BuscadePesquisa
            placeholder="Buscar por título ou tag..."
            value={busca}
            onChange={(e) => { setBusca(e.target.value); setPage(1); }}
          />

          <div className="lista-noticias">
            {noticias.length === 0 && <p>Nenhuma notícia cadastrada.</p>}

            {noticias.map((n) => (
              <div key={n.id} className="noticia-item">
                {n.imagem_url && <img src={n.imagem_url} alt={n.titulo} />}

                <div className="info-noticia">
                  <span className="tag">{n.tag}</span>
                  <strong>{n.titulo}</strong>
                  <p>{n.resumo}</p>

                  {n.link_externo && (
                    <a href={n.link_externo} target="_blank" rel="noopener noreferrer">
                      Ver publicação
                    </a>
                  )}

                  <span className={`status-${n.status}`}>{n.status}</span>
                </div>

                <div className="acoes-noticia">
                  <button
                    onClick={() => mudarStatus(n.id, "publicado")}
                    className="btn-publicar"
                  >
                    Publicar
                  </button>

                  <button
                    onClick={() => mudarStatus(n.id, "arquivado")}
                    className="btn-arquivar"
                  >
                    Arquivar
                  </button>

                  <button
                    onClick={() => removerNoticia(n.id)}
                    className="btn-remover"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Paginacao page={page} totalPages={totalPages} total={total} onChange={setPage} />
        </div>
      </section>
    </main>
  );
}
