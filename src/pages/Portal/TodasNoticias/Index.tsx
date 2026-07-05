import { useState } from 'react';
import Cabecalho from '../../../components/Cabecalho/Index';
import CarrosselHome from '../../../components/Carrossel/Index';
import Busca from '../../../components/BuscadePesquisa/Index';
import SecaoNoticias from '../../../components/SecaoNoticias/Index';
import { useReveal } from '../../../hooks/useReveal';
import '../../../styles/Animations.css';
import './Styles.css';

export default function TodasNoticias() {
  useReveal();
  const [termoBusca, setTermoBusca] = useState('');

  return (
    <div className='layout-pagina-noticias'>
      <Cabecalho />
      <main className="conteudo-principal-noticias">
        <CarrosselHome />
        <Busca onBuscar={setTermoBusca} />
        <SecaoNoticias esconderBotao={true} filtro={termoBusca} />
      </main>
    </div>
  );
}