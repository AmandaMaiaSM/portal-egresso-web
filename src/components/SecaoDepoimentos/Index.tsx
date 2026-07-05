import { useState, useEffect } from 'react';
import './Styles.css';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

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

const SecaoDepoimentos = () => {
  const navigate = useNavigate();
  const [depoimentos, setDepoimentos] = useState<Depoimento[]>([]);

  useEffect(() => {
    api
      .get<DepoimentoAPI[]>("/depoimentos")
      .then((res) => {
        const lista = res.data.map((d) => ({
          id: d.id,
          nome: d.aluno?.nome || "Egresso IEMA",
          curso: d.aluno?.curso || "",
          texto: d.texto,
        }));
        setDepoimentos(lista);
      })
      .catch(() => setDepoimentos([]));
  }, []);

  return (
    <section className="secao-depoimentos-SD" id="depoimentos">
      <div className="container-depoimento-SD">
        <h2 data-reveal>Depoimentos dos nossos alunos</h2>
        <p className="subtitulo-depoimentos-SD" data-reveal style={{ transitionDelay: "0.1s" }}>
          Conheça as histórias que marcaram a trajetória de nossos ex-alunos.
        </p>

        <div className="cards-depoimentos-SD">
          {depoimentos.length === 0 && (
            <p>Ainda não há depoimentos publicados.</p>
          )}
          {depoimentos.map((item, index) => (
            <div
              className="card-depoimento-SD"
              key={item.id}
              data-reveal
              style={{ transitionDelay: `${index * 0.13}s` }}
            >
              <div className="dep-avatar-inicial-SD">
                {item.nome.charAt(0).toUpperCase()}
              </div>
              <p>"{item.texto}"</p>
              <h3>{item.nome}</h3>
              {item.curso && <span>{item.curso}</span>}
            </div>
          ))}
        </div>

        <div className="centralizar-SD" data-reveal style={{ transitionDelay: "0.3s" }}>
          <button className="botao-ver-mais-SD" onClick={() => navigate("/painel-publico/depoimentosAlunos")}>
            Ver Mais Depoimentos
          </button>
        </div>
      </div>
    </section>
  );
};

export default SecaoDepoimentos;