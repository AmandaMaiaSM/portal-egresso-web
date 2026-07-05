import {
  rotuloStatus,
  VARIANTE_STATUS,
  type CandidaturaStatus,
  type PerspectivaCandidatura,
} from "../../constants/candidaturaStatus";
import "./Styles.css";

interface StatusCandidaturaProps {
  status: CandidaturaStatus;
  perspectiva?: PerspectivaCandidatura;
  className?: string;
}

// Badge único para o estágio de uma candidatura, usado por aluno e empresa.
export default function StatusCandidatura({
  status,
  perspectiva = "aluno",
  className = "",
}: StatusCandidaturaProps) {
  return (
    <span
      className={`status-candidatura status-candidatura--${VARIANTE_STATUS[status]} ${className}`.trim()}
    >
      {rotuloStatus(status, perspectiva)}
    </span>
  );
}
