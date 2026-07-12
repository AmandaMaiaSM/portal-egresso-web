import { useState, useEffect } from "react";
import { Trash2 } from "lucide-react";
import api from "../../../services/api";
import { useConfirm } from "../../../components/ConfirmDialog/Index";
import "./Styles.css";

interface Slide {
  id: number;
  titulo: string;
  subtitulo: string | null;
  imagem_url: string;
  link: string | null;
  ordem: number;
  ativo: boolean;
}

export default function ConfiguracaoSlide() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [preview, setPreview] = useState("");
  const confirmar = useConfirm();

  const [form, setForm] = useState({
    titulo: "",
    subtitulo: "",
    link: "",
    imagem_url: "",
  });

  // Lista todos os slides (rota admin, inclui inativos).
  const carregar = () => {
    api
      .get<Slide[]>("/slides/admin")
      .then((res) => setSlides(res.data))
      .catch(() => setSlides([]));
  };

  useEffect(() => {
    carregar();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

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

  // Cria um slide (no fim da ordem).
  async function adicionarSlide(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post("/slides", {
        titulo: form.titulo,
        subtitulo: form.subtitulo,
        link: form.link,
        imagem_url: form.imagem_url,
        ordem: slides.length,
        ativo: true,
      });
      setForm({ titulo: "", subtitulo: "", link: "", imagem_url: "" });
      setPreview("");
      carregar();
    } catch {
      alert("Não foi possível adicionar o slide.");
    }
  }

  async function removerSlide(id: number) {
    const ok = await confirmar({
      titulo: "Excluir slide",
      mensagem: "Excluir este slide permanentemente?",
      confirmar: "Excluir",
      perigo: true,
    });
    if (!ok) return;
    try {
      await api.delete(`/slides/${id}`);
      carregar();
    } catch {
      alert("Não foi possível excluir o slide.");
    }
  }

  // Ativa/desativa a exibição no carrossel público.
  async function togglePublicacao(slide: Slide) {
    try {
      await api.put(`/slides/${slide.id}`, { ativo: !slide.ativo });
      carregar();
    } catch {
      alert("Não foi possível atualizar o slide.");
    }
  }

  // Troca a ordem entre dois slides.
  async function mover(index: number, direcao: -1 | 1) {
    const alvo = index + direcao;
    if (alvo < 0 || alvo >= slides.length) return;
    const a = slides[index];
    const b = slides[alvo];
    try {
      await Promise.all([
        api.put(`/slides/${a.id}`, { ordem: b.ordem }),
        api.put(`/slides/${b.id}`, { ordem: a.ordem }),
      ]);
      carregar();
    } catch {
      alert("Não foi possível reordenar.");
    }
  }

  return (
    <main className="dashboard-grid-slides">
      <header className="dashboard-header-slides">
        <div>
          <h1>Configuração do Carrossel</h1>
          <p>Gerencie os slides exibidos na página inicial</p>
        </div>
      </header>

      <section className="main-content-slides">
        {/* FORMULÁRIO */}
        <div className="card-container-slides">
          <h3>Adicionar Slide</h3>

          <form className="form-slide" onSubmit={adicionarSlide}>
            <input
              type="text"
              name="titulo"
              placeholder="Título do slide"
              value={form.titulo}
              onChange={handleChange}
              required
            />

            <textarea
              name="subtitulo"
              placeholder="Texto do slide"
              value={form.subtitulo}
              onChange={handleChange}
            />

            <input
              type="text"
              name="link"
              placeholder="Link do botão (opcional)"
              value={form.link}
              onChange={handleChange}
            />

            <div className="campo-imagem-slide">
              <label>Imagem do slide</label>
              <input type="file" accept="image/*" onChange={handleImagem} required />
              {preview && <img src={preview} alt="preview" className="preview-slide" />}
            </div>

            <button className="btn-primario">Adicionar Slide</button>
          </form>
        </div>

        {/* LISTA DE SLIDES */}
        <div className="card-container-slides">
          <h3>Slides Cadastrados</h3>

          <div className="lista-slides">
            {slides.length === 0 && <p>Nenhum slide cadastrado.</p>}

            {slides.map((slide, index) => (
              <div key={slide.id} className="slide-item">
                <img src={slide.imagem_url} alt={slide.titulo} />

                <div className="info-slide">
                  <strong>{slide.titulo}</strong>
                  <p>{slide.subtitulo}</p>
                  <span className={slide.ativo ? "status-publicado" : "status-rascunho"}>
                    {slide.ativo ? "Publicado no portal" : "Oculto"}
                  </span>
                </div>

                <div className="acoes-slide">
                  <button onClick={() => togglePublicacao(slide)} className="btn-publicar">
                    {slide.ativo ? "Ocultar" : "Publicar"}
                  </button>

                  <button onClick={() => mover(index, -1)}>↑</button>
                  <button onClick={() => mover(index, 1)}>↓</button>

                  <button onClick={() => removerSlide(slide.id)} className="btn-remover">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
