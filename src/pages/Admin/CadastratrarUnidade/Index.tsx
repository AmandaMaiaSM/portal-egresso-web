import { useState, useEffect } from "react";
import { Trash2 } from "lucide-react";
import api from "../../../services/api";
import "./Styles.css";

interface Unidade {
  id: number;
  nome: string;
  cidade: string | null;
  estado: string | null;
  ativo: boolean;
}

export default function CadastrarUnidade() {
  const [unidades, setUnidades] = useState<Unidade[]>([]);

  const [form, setForm] = useState({
    nome: "",
    estado: "",
    cidade: "",
  });

  // Lista as unidades (/unidades é público, mas aqui usamos no painel admin).
  const carregar = () => {
    api
      .get<Unidade[]>("/unidades")
      .then((res) => setUnidades(res.data))
      .catch(() => setUnidades([]));
  };

  useEffect(() => {
    carregar();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Cria a unidade.
  async function cadastrarUnidade(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post("/unidades", {
        nome: form.nome,
        cidade: form.cidade,
        estado: form.estado,
      });
      setForm({ nome: "", estado: "", cidade: "" });
      carregar();
    } catch {
      alert("Não foi possível cadastrar a unidade.");
    }
  }

  async function removerUnidade(id: number) {
    if (!confirm("Excluir esta unidade?")) return;
    try {
      await api.delete(`/unidades/${id}`);
      carregar();
    } catch {
      alert("Não foi possível excluir a unidade.");
    }
  }

  return (
    <main className="dashboard-grid-unidades">
      <header className="dashboard-header-unidades">
        <div>
          <h1>Cadastrar Unidade IEMA</h1>
          <p>Expansão de unidades educacionais</p>
        </div>
      </header>

      <section className="main-content-unidades">
        {/* FORMULÁRIO */}
        <div className="card-container-unidades">
          <h3>Nova Unidade</h3>

          <form className="form-unidade" onSubmit={cadastrarUnidade}>
            <input
              type="text"
              name="nome"
              placeholder="Nome da unidade"
              value={form.nome}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="estado"
              placeholder="UF / Estado"
              value={form.estado}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="cidade"
              placeholder="Cidade"
              value={form.cidade}
              onChange={handleChange}
              required
            />

            <button className="btn-primario">Cadastrar Unidade</button>
          </form>
        </div>

        {/* LISTA */}
        <div className="card-container-unidades">
          <h3>Unidades Cadastradas</h3>

          <div className="lista-unidades">
            {unidades.length === 0 && <p>Nenhuma unidade cadastrada.</p>}

            {unidades.map((unidade) => (
              <div key={unidade.id} className="unidade-item">
                <div className="info-unidade">
                  <strong>{unidade.nome}</strong>
                  <small>
                    {unidade.cidade}
                    {unidade.estado ? ` - ${unidade.estado}` : ""}
                  </small>
                </div>

                <button
                  onClick={() => removerUnidade(unidade.id)}
                  className="btn-remover"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
