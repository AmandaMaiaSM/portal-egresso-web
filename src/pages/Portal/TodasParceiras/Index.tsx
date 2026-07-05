import { useState, useEffect } from 'react';
import Cabecalho from "../../../components/Cabecalho/Index";
import CarrosselHome from '../../../components/Carrossel/Index';
import BuscadePesquisa from "../../../components/BuscadePesquisa/Index";
import api from '../../../services/api';
import './Styles.css';

interface Empresa {
  id: number;
  nome: string;
  bio: string | null;
  avatar_url: string | null;
}

export default function TodasParceiras() {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [termoBusca, setTermoBusca] = useState("");
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    api.get("/users/parceiras")
      .then((res) => setEmpresas(res.data))
      .finally(() => setCarregando(false));
  }, []);

  const empresasFiltradas = empresas.filter((empresa) =>
    empresa.nome.toLowerCase().includes(termoBusca.toLowerCase())
  );

  return (
    <div className="layout-pagina-Parceiras">
      <Cabecalho />
      <main className="conteudo-principal-Parceiras">
        <CarrosselHome />
        <div className="topo-paginas">
          <h1>Empresas Parceiras</h1>
        </div>

        <BuscadePesquisa onBuscar={(termo) => setTermoBusca(termo)} />

        {carregando ? (
          <p style={{ textAlign: "center", padding: 32 }}>Carregando empresas...</p>
        ) : (
          <section className="grid-parceiras">
            {empresasFiltradas.length > 0 ? (
              empresasFiltradas.map((empresa) => (
                <div key={empresa.id} className="card-parceira">
                  <div className="logo-container-parceiro">
                    {empresa.avatar_url ? (
                      <img src={empresa.avatar_url} alt={`Logo ${empresa.nome}`} />
                    ) : (
                      <div className="logo-placeholder">{empresa.nome.charAt(0).toUpperCase()}</div>
                    )}
                  </div>
                  <h3>{empresa.nome}</h3>
                  {empresa.bio && <span>{empresa.bio}</span>}
                </div>
              ))
            ) : (
              <p className="sem-resultados">
                {termoBusca
                  ? `Nenhuma empresa encontrada com "${termoBusca}"`
                  : "Nenhuma empresa parceira cadastrada ainda."}
              </p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
