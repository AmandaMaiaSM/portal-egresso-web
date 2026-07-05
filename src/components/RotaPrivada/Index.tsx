// Protege rotas que exigem login.
// Opcionalmente restringe a um tipo de usuário (aluno, empresa, admin).

import { Navigate } from "react-router-dom";
import { useAuth, type TipoUsuario } from "../../contexts/AuthContext";

interface RotaPrivadaProps {
  children: React.ReactNode;
  tipoPermitido?: TipoUsuario;
}

export default function RotaPrivada({
  children,
  tipoPermitido,
}: RotaPrivadaProps) {
  const { usuario, carregando } = useAuth();

  // Aguarda a recuperação da sessão para não redirecionar à toa.
  if (carregando) {
    return <div style={{ padding: 40 }}>Carregando...</div>;
  }

  // Não logado → manda para o login.
  if (!usuario) {
    return <Navigate to="/loginAlunoIEMA" replace />;
  }

  // Logado, mas com perfil diferente do exigido pela rota.
  if (tipoPermitido && usuario.tipo !== tipoPermitido) {
    return <Navigate to="/loginAlunoIEMA" replace />;
  }

  return <>{children}</>;
}
