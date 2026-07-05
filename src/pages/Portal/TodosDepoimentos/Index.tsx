import  { useState, useEffect } from 'react';

import Cabecalho from '../../../components/Cabecalho/Index';
import CarrosselHome from '../../../components/Carrossel/Index';
import BuscadePesquisa  from '../../../components/BuscadePesquisa/Index';
import api from '../../../services/api';
import './Styles.css';

interface Depoimento {
  id: number;
  nome: string;
  curso: string;
  texto: string;
}

interface DepoimentoAPI {
  id: number;
  texto: string;
  aluno?: { nome: string; curso: string | null };
}

export default function TodosDepoimentos() {
  const [depoimentos, setDepoimentos] = useState<Depoimento[]>([]);
  const [depoimentosFiltrados, setDepoimentosFiltrados] = useState<Depoimento[]>([]);

  const handleBuscar = (termo: string) => {
    if (termo.trim() === '') {
      setDepoimentosFiltrados(depoimentos);
    } else {
      const filtrados = depoimentos.filter(
        (item) =>
          item.nome.toLowerCase().includes(termo.toLowerCase()) ||
          item.curso.toLowerCase().includes(termo.toLowerCase()) ||
          item.texto.toLowerCase().includes(termo.toLowerCase())
      );
      setDepoimentosFiltrados(filtrados);
    }
  };

  // Busca os depoimentos aprovados (rota pública /depoimentos).
  useEffect(() => {
    api
      .get<DepoimentoAPI[]>('/depoimentos')
      .then((res) => {
        const lista = res.data.map((d) => ({
          id: d.id,
          nome: d.aluno?.nome || 'Egresso IEMA',
          curso: d.aluno?.curso || '',
          texto: d.texto,
        }));
        setDepoimentos(lista);
        setDepoimentosFiltrados(lista);
      })
      .catch(() => {
        setDepoimentos([]);
        setDepoimentosFiltrados([]);
      });
  }, []);

  return (
    <div className="layout-pagina-Depoimentos">
      <Cabecalho />
      
      <main className="conteudo-principal-Depoimentos">
        {/* Carrossel no topo, colado no cabeçalho */}
        <CarrosselHome />
        <BuscadePesquisa onBuscar={handleBuscar} />

        <div className="topo-paginas">
          <h1>Todos os Depoimentos</h1>
        </div>

        <section className="grid-depoimentos">
          {depoimentosFiltrados.map((item) => (
            <div key={item.id} className="card-depoimento">
              <div className="dep-avatar-inicial">
                {item.nome.charAt(0).toUpperCase()}
              </div>
              <p className="texto-depoimento">"{item.texto}"</p>
              <h3 className="nome-depoimento">{item.nome}</h3>
              {item.curso && <span className="curso-depoimento">{item.curso}</span>}
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}