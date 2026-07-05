import { useState, useEffect } from "react";
import { Trash2 } from "lucide-react";
import api from "../../../services/api";
import "./Styles.css";

interface Empresa {
  id: number;
  nome: string;
  email: string;
}

interface Unidade {
  id: number;
  nome: string;
  cidade: string;
  estado: string;
}

interface Conexao {
  id: number;
  aluno: { id: number; nome: string };
  empresa: { id: number; nome: string };
  vaga: { id: number; titulo: string };
}

export default function DeletarConexoes() {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [conexoes, setConexoes] = useState<Conexao[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/users?tipo=empresa"),
      api.get("/unidades"),
      api.get("/empregos"),
    ]).then(([resEmpresas, resUnidades, resEmpregos]) => {
      setEmpresas(resEmpresas.data);
      setUnidades(resUnidades.data);
      setConexoes(resEmpregos.data);
    }).finally(() => setCarregando(false));
  }, []);

  async function removerEmpresa(id: number) {
    if (!window.confirm("Deseja realmente excluir esta empresa e todos os seus dados?")) return;
    try {
      await api.delete(`/users/${id}`);
      setEmpresas(empresas.filter((e) => e.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error || "Erro ao excluir empresa.");
    }
  }

  async function removerUnidade(id: number) {
    if (!window.confirm("Deseja realmente excluir esta unidade?")) return;
    try {
      await api.delete(`/unidades/${id}`);
      setUnidades(unidades.filter((u) => u.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error || "Erro ao excluir unidade.");
    }
  }

  async function removerConexao(id: number) {
    if (!window.confirm("Deseja realmente desfazer esta conexão?")) return;
    try {
      await api.delete(`/empregos/${id}`);
      setConexoes(conexoes.filter((c) => c.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error || "Erro ao excluir conexão.");
    }
  }

  if (carregando) {
    return (
      <main className="dashboard-grid-deletar">
        <header className="dashboard-header-deletar">
          <div><h1>Deletar Conexões</h1></div>
        </header>
        <p style={{ padding: 24 }}>Carregando...</p>
      </main>
    );
  }

  return (
    <main className="dashboard-grid-deletar">
      <header className="dashboard-header-deletar">
        <div>
          <h1>Deletar Conexões</h1>
          <p>Administração avançada do sistema</p>
        </div>
      </header>

      <section className="main-content-deletar">
        {/* COLUNA: EMPRESAS */}
        <div className="card-container-deletar">
          <h3>Empresas do Portal</h3>
          <div className="lista-deletar">
            {empresas.length === 0 && <p className="texto-informativo">Nenhuma empresa cadastrada.</p>}
            {empresas.map((e) => (
              <div key={e.id} className="item-deletar">
                <div className="info-deletar">
                  <strong>{e.nome}</strong>
                  <span>{e.email}</span>
                </div>
                <button
                  onClick={() => removerEmpresa(e.id)}
                  className="btn-remover"
                  title="Excluir Empresa"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* COLUNA: UNIDADES */}
        <div className="card-container-deletar">
          <h3>Unidades do IEMA</h3>
          <div className="lista-deletar">
            {unidades.length === 0 && <p className="texto-informativo">Nenhuma unidade cadastrada.</p>}
            {unidades.map((u) => (
              <div key={u.id} className="item-deletar">
                <div className="info-deletar">
                  <strong>{u.nome}</strong>
                  <span>{u.cidade} — {u.estado}</span>
                </div>
                <button
                  onClick={() => removerUnidade(u.id)}
                  className="btn-remover"
                  title="Excluir Unidade"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* COLUNA: CONEXÕES */}
        <div className="card-container-deletar">
          <h3>Conexões Empresa ↔ Egresso</h3>
          <div className="lista-deletar">
            {conexoes.length === 0 && <p className="texto-informativo">Nenhuma conexão registrada.</p>}
            {conexoes.map((c) => (
              <div key={c.id} className="item-deletar">
                <div className="info-deletar">
                  <strong>{c.aluno?.nome || "—"}</strong>
                  <span>{c.empresa?.nome || "—"}</span>
                  <small>{c.vaga?.titulo || "—"}</small>
                </div>
                <button
                  onClick={() => removerConexao(c.id)}
                  className="btn-remover"
                  title="Excluir Conexão"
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
