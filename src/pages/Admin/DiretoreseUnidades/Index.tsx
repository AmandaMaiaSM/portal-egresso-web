import { useState, useEffect } from "react";
import { User, Mail, Trash2, UserCheck } from "lucide-react";
import api from "../../../services/api";
import "./Styles.css";

interface Diretor {
  id: number;
  nome: string;
  cargo: string | null;
  email: string | null;
  unidade_id: number;
}

interface Unidade {
  id: number;
  nome: string;
}

export default function DiretoresUnidades() {
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [diretores, setDiretores] = useState<Diretor[]>([]);

  // Formulário de novo diretor.
  const [form, setForm] = useState({
    nome: "",
    cargo: "Diretor",
    email: "",
    unidade_id: "",
  });

  const carregar = () => {
    api.get<Unidade[]>("/unidades").then((res) => setUnidades(res.data)).catch(() => {});
    api.get<Diretor[]>("/diretores").then((res) => setDiretores(res.data)).catch(() => {});
  };

  useEffect(() => {
    carregar();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Cria/atribui um diretor a uma unidade.
  async function atribuirDiretor(e: React.FormEvent) {
    e.preventDefault();
    if (!form.unidade_id) {
      alert("Selecione a unidade.");
      return;
    }
    try {
      await api.post("/diretores", {
        nome: form.nome,
        cargo: form.cargo,
        email: form.email,
        unidade_id: Number(form.unidade_id),
      });
      setForm({ nome: "", cargo: "Diretor", email: "", unidade_id: "" });
      carregar();
    } catch {
      alert("Não foi possível atribuir o diretor.");
    }
  }

  async function removerDiretor(id: number) {
    if (!confirm("Remover este diretor?")) return;
    try {
      await api.delete(`/diretores/${id}`);
      carregar();
    } catch {
      alert("Não foi possível remover o diretor.");
    }
  }

  // Agrupa os diretores por unidade para exibição.
  const diretoresDaUnidade = (unidadeId: number) =>
    diretores.filter((d) => d.unidade_id === unidadeId);

  return (
    <main className="admin-container">
      <header className="admin-header">
        <div>
          <h1>Gestão de Diretores</h1>
          <p>Controle de responsáveis pelas unidades</p>
        </div>
      </header>

      {/* FORM DE ATRIBUIÇÃO */}
      <section className="units-grid">
        <h2>Atribuir Diretor</h2>
        <form className="form-diretor" onSubmit={atribuirDiretor} style={{ display: "grid", gap: 8, maxWidth: 420 }}>
          <input
            type="text"
            name="nome"
            placeholder="Nome do diretor"
            value={form.nome}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="E-mail"
            value={form.email}
            onChange={handleChange}
          />
          <select name="cargo" value={form.cargo} onChange={handleChange}>
            <option value="Diretor">Diretor</option>
            <option value="Coordenador">Coordenador</option>
            <option value="Admin Unidade">Admin Unidade</option>
          </select>
          <select name="unidade_id" value={form.unidade_id} onChange={handleChange} required>
            <option value="">Selecionar unidade</option>
            {unidades.map((u) => (
              <option key={u.id} value={u.id}>{u.nome}</option>
            ))}
          </select>
          <button className="btn-apply" type="submit">
            <UserCheck size={16} /> Atribuir
          </button>
        </form>
      </section>

      {/* UNIDADES E SEUS DIRETORES */}
      <section className="units-grid">
        <h2>Unidades IEMA</h2>

        <div className="cards-wrapper">
          {unidades.length === 0 && <p>Nenhuma unidade cadastrada.</p>}

          {unidades.map((unidade) => {
            const lista = diretoresDaUnidade(unidade.id);
            return (
              <div key={unidade.id} className="unit-card">
                <div className="unit-header">
                  <h3>{unidade.nome}</h3>
                </div>

                {lista.length === 0 ? (
                  <div className="no-director">Nenhum diretor atribuído</div>
                ) : (
                  lista.map((d) => (
                    <div key={d.id} className="director-details">
                      <p><User size={16} /> {d.nome} {d.cargo ? `(${d.cargo})` : ""}</p>
                      {d.email && <p><Mail size={16} /> {d.email}</p>}
                      <button className="btn-secondary" onClick={() => removerDiretor(d.id)}>
                        <Trash2 size={14} /> Remover
                      </button>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
