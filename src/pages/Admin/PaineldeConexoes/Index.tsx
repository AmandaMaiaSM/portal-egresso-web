import { useState, useEffect } from "react";

import BuscadePesquisa from "../../../components/BuscadePesquisa/Index";
import api from "../../../services/api";
import "./Styles.css";

// Conexão = uma contratação (emprego) ligando aluno, empresa e vaga.
interface Conexao {
  id: number;
  data_contratacao: string;
  data_desligamento: string | null;
  aluno?: { nome: string; email: string };
  empresa?: { nome: string };
  vaga?: { titulo: string };
}

export default function PainelDeConexoes() {
  const [conexoes, setConexoes] = useState<Conexao[]>([]);
  const [busca, setBusca] = useState("");

  // Lista todas as contratações (rota admin /empregos, com joins).
  useEffect(() => {
    api
      .get<Conexao[]>("/empregos")
      .then((res) => setConexoes(res.data))
      .catch(() => setConexoes([]));
  }, []);

  const conexoesFiltradas = conexoes.filter((c) => {
    const termo = busca.toLowerCase();
    return (
      (c.aluno?.nome || "").toLowerCase().includes(termo) ||
      (c.empresa?.nome || "").toLowerCase().includes(termo)
    );
  });

  return (
    <main className="dashboard-grid-painel-conexoes">
      <header className="dashboard-header-conexoes">
        <div>
          <h1>Painel de Conexões</h1>
          <p>Contratações realizadas entre egressos e empresas parceiras</p>
        </div>
      </header>

      <section className="main-content-conexoes">
        <div className="card-container-conexoes">
          <BuscadePesquisa
            placeholder="Buscar por aluno ou empresa..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />

          <h3>Conexões ({conexoesFiltradas.length})</h3>

          <div className="lista-empresas-conexoes">
            {conexoesFiltradas.length === 0 && (
              <p>Nenhuma conexão registrada.</p>
            )}

            {conexoesFiltradas.map((c) => (
              <div key={c.id} className="empresa-item-conexoes">
                <div className="info-empresa-conexoes">
                  <strong>{c.aluno?.nome || "Aluno"}</strong>
                  <span>contratado por {c.empresa?.nome || "Empresa"}</span>
                  {c.vaga?.titulo && <small>Vaga: {c.vaga.titulo}</small>}
                  <span className={c.data_desligamento ? "status-arquivado" : "status-publicado"}>
                    {c.data_desligamento ? "Encerrado" : "Ativo"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
