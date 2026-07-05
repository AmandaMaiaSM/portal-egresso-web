import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import RotaPrivada from "../components/RotaPrivada/Index";

// Páginas públicas
import LayoutPortalBublico from "../layout/LayoutPortalBublico/Index";
import TodasNoticias from "../pages/Portal/TodasNoticias/Index";
import DetalheNoticia from "../pages/Portal/DetalheNoticia/Index";
import TodasParceiras from "../pages/Portal/TodasParceiras/Index";
import TodosDepoimentos from "../pages/Portal/TodosDepoimentos/Index";
import LoginAluno from "../pages/Alunos/Login/Index";

// Layout do aluno e suas páginas internas
import LayoutPortalAluno from "../layout/LayoutPortalAluno/Index";
// Páginas internas do aluno
import PerfilAluno from "../pages/Alunos/PerfilAluno/Index";
import VagasCompativeis from "../pages/Alunos/VagasCompativeis/Index";
import MinhasCandidaturas from "../pages/Alunos/MinhasCandidaturas/Index";
import ConfiguracaoAluno from "../pages/Alunos/ConfiguracaoAluno/Index";
import CadastroAluno from "../pages/Alunos/CadastroAlunoLogin/Index";
import EsqueciMinhaSenhaAluno from "../pages/Alunos/EsqueciMinhaSenhaAluno/Index";
import Trilhasdecursos from "../pages/Alunos/Trilhasdecursos/Index";
import ListaTrilhas from "../pages/Alunos/ListaTrilhasNova/Index";
import DetalhesCurso from "../pages/Alunos/DetalhesCursoTrilha/Index";
import MeusDepoimentos from "../pages/Alunos/MeusDepoimentos/Index";

//Paginas para empresa/parceiros
import LayoutPortalEmpresa from "../layout/LayoutPortalEmpresa/Index";
import DashboardEmpresa from "../pages/Parceiras/DashboardEmpresa/Index";
import GestaodeVagas from "../pages/Parceiras/GestaodeVagas/Index";
import TalentosCandidatos from "../pages/Parceiras/TalentosCandidatos/Index";
import HistoricoRelatorios from "../pages/Parceiras/HistoricoRelatorios/Index";
import ConfiguracaoEmpresa from "../pages/Parceiras/ConfiguracaoEmpresa/Index";


// Layout do administrador e suas páginas internas
import LayoutAdmin from "../layout/LayoutAdmin/Index";
import DashboardAdmin from "../pages/Admin/DashboardAdmin/Index";
import GestaodeDepoimentos from "../pages/Admin/GestaodeDepoimentos/Index";
import CentralNoticias from "../pages/Admin/CentraldeNoticias/Index";
import PainelDeConexoes from "../pages/Admin/PaineldeConexoes/Index";
import SlidesAdmin from "../pages/Admin/ConfiguracaoSlide/Index";
import GerenciamentoEmpresas from "../pages/Admin/GerenciamentoEmpresas/Index";
import GestaodeAlunos from "../pages/Admin/GestaodeAlunos/Index";
import GerenciamentoCursos from "../pages/Admin/GerenciamentoCursos/Index";
import GerenciamentoHabilidades from "../pages/Admin/GerenciamentoHabilidades/Index";
import CadastrarUnidade from "../pages/Admin/CadastratrarUnidade/Index";
import DiretoresUnidades from "../pages/Admin/DiretoreseUnidades/Index";
import CadastrarTrilhasCursos from "../pages/Admin/CadastrarTrilhasCursos/Index";
import TrilhasCadastradasAdmin from "../pages/Admin/TrilhasCadastradasAdmin/Index";
import EditarTrilha from "../pages/Admin/EditarTrilha/Index";
import ConfiguracaoPortal  from "../pages/Admin/ConfiguracoesPortal/Index";
import PreRegistroAlunos from "../pages/Admin/PreRegistroAlunos/Index";
import CandidaturasAdmin from "../pages/Admin/Candidaturas/Index";






export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* CAMPO PÚBLICO */}
        <Route path="/" element={<Navigate to="/painel-publico" replace />} />
        <Route path="/painel-publico" element={<LayoutPortalBublico />} />
        <Route path="/painel-publico/noticias" element={<TodasNoticias />} />
        <Route path="/painel-publico/parceiras" element={<TodasParceiras />} />
        <Route path="/painel-publico/noticia/:id" element={<DetalheNoticia />} />
        <Route path="/painel-publico/depoimentosAlunos" element={<TodosDepoimentos />} />
      

        {/* LOGIN */}
        <Route path="/login" element={<LoginAluno />} />
        <Route path="/loginAlunoIEMA" element={<Navigate to="/login" replace />} />
        <Route path="/cadastro" element={<CadastroAluno />} />
        <Route path="/cadastroAlunoIEMA" element={<Navigate to="/cadastro" replace />} />
        <Route path="/esqueci-senha" element={<EsqueciMinhaSenhaAluno />} />
        <Route path="/esqueci-minha-senha-aluno" element={<Navigate to="/esqueci-senha" replace />} />

        {/* CAMPO ALUNO */}
        <Route
          path="/painel-aluno"
          element={
            <RotaPrivada tipoPermitido="aluno">
              <LayoutPortalAluno />
            </RotaPrivada>
          }
        >
          <Route index element={<PerfilAluno />} />
          <Route path="perfil" element={<PerfilAluno />} />
          <Route path="vagas-compativeis" element={<VagasCompativeis />} />
          <Route path="minhas-candidaturas" element={<MinhasCandidaturas />} />
          <Route path="curriculo" element={<Navigate to="/painel-aluno/perfil" replace />} />
          <Route path="configuracoes" element={<ConfiguracaoAluno />} />
          <Route path="trilhas" element={<Trilhasdecursos />} />
          <Route path="trilhas/novas" element={<ListaTrilhas tipo="novas" />} />
          <Route path="trilhas/minhas" element={<ListaTrilhas tipo="realizadas" />} />
          <Route path="trilhas/:id" element={<DetalhesCurso />} />
          <Route path="meus-depoimentos" element={<MeusDepoimentos />} />
        </Route>
        {/* redirect legado do painel aluno */}
        <Route path="/painelAlunoIEMA/*" element={<Navigate to="/painel-aluno" replace />} />

        {/* EMPRESA */}
        <Route
          path="/painel-empresa"
          element={
            <RotaPrivada tipoPermitido="empresa">
              <LayoutPortalEmpresa />
            </RotaPrivada>
          }
        >
          <Route index element={<DashboardEmpresa />} />
          <Route path="dashboard" element={<DashboardEmpresa />} />
          <Route path="gestao-vagas" element={<GestaodeVagas />} />
          <Route path="candidatos" element={<TalentosCandidatos />} />
          <Route path="Candidatostalentos" element={<Navigate to="/painel-empresa/candidatos" replace />} />
          <Route path="historico-relatorios" element={<HistoricoRelatorios />} />
          <Route path="configuracao-empresa" element={<ConfiguracaoEmpresa />} />
        </Route>
        
        {/*Campo administrador*/}
        <Route
          path="/painel-admin"
          element={
            <RotaPrivada tipoPermitido="admin">
              <LayoutAdmin />
            </RotaPrivada>
          }
        >
          <Route index element={<DashboardAdmin />} />
          <Route path="dashboard" element={<DashboardAdmin />} />
          <Route path="gestao-depoimentos" element={<GestaodeDepoimentos />} />
          <Route path="central-noticias" element={<CentralNoticias />} />
          <Route path="painel-conexoes" element={<PainelDeConexoes />} />
          <Route path="painel-slides" element={<SlidesAdmin />} />
          <Route path="gerenciamento-empresas" element={<GerenciamentoEmpresas />} />
          <Route path="gestao-alunos" element={<GestaodeAlunos />} />
          <Route path="candidaturas" element={<CandidaturasAdmin />} />
          <Route path="gerenciamento-cursos" element={<GerenciamentoCursos />} />
          <Route path="gerenciamento-habilidades" element={<GerenciamentoHabilidades />} />
          <Route path="cadastrar-unidades" element={<CadastrarUnidade />} />
          <Route path="diretores-unidades" element={<DiretoresUnidades />} />
          <Route path="cadastrar-trilhas" element={<CadastrarTrilhasCursos/>}/>
          <Route path="trilhasAdmin-cadastradas" element={<TrilhasCadastradasAdmin/>}/>
          <Route path="editar-trilha/:id" element={<EditarTrilha/>}/>
          <Route path="configuracoes-portal" element={<ConfiguracaoPortal />} />
          <Route path="pre-registro-alunos" element={<PreRegistroAlunos />} />
        </Route>
        
        
        {/* 404 */}
        <Route path="*" element={<h1>Página não encontrada (404)</h1>} />

      </Routes>
    </BrowserRouter>
  );
}