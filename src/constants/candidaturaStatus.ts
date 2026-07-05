// Pipeline de recrutamento (configurável por vaga).
// Espelha o catálogo do back-end em src/constants/pipeline.js.

export type CandidaturaStatus =
  | "inscrito"
  | "analise"
  | "entrevista"
  | "teste"
  | "aprovado"
  | "contratado"
  | "reprovado";

export type PerspectivaCandidatura = "aluno" | "empresa";

// catálogo ordenado das etapas do funil (sem o lateral "reprovado")
export const ETAPAS_CONFIG: { chave: CandidaturaStatus; rotulo: string }[] = [
  { chave: "inscrito", rotulo: "Inscrito" },
  { chave: "analise", rotulo: "Em análise" },
  { chave: "entrevista", rotulo: "Entrevista" },
  { chave: "teste", rotulo: "Teste técnico" },
  { chave: "aprovado", rotulo: "Aprovado" },
  { chave: "contratado", rotulo: "Contratado" },
];

export const ETAPA_REPROVADO: CandidaturaStatus = "reprovado";

// variante visual de cada etapa (mapeada para classes do badge)
export type VarianteStatus = "andamento" | "selecionado" | "sucesso" | "erro";

export const VARIANTE_STATUS: Record<CandidaturaStatus, VarianteStatus> = {
  inscrito: "andamento",
  analise: "andamento",
  entrevista: "selecionado",
  teste: "selecionado",
  aprovado: "sucesso",
  contratado: "sucesso",
  reprovado: "erro",
};

// rótulos por perspectiva (aluno vê linguagem mais amigável no desfecho)
const ROTULOS: Record<PerspectivaCandidatura, Record<CandidaturaStatus, string>> = {
  aluno: {
    inscrito: "Inscrito",
    analise: "Em análise",
    entrevista: "Entrevista",
    teste: "Teste técnico",
    aprovado: "Aprovado",
    contratado: "Contratado",
    reprovado: "Não selecionado",
  },
  empresa: {
    inscrito: "Inscrito",
    analise: "Em análise",
    entrevista: "Entrevista",
    teste: "Teste técnico",
    aprovado: "Aprovado",
    contratado: "Contratado",
    reprovado: "Reprovado",
  },
};

export function rotuloStatus(
  status: CandidaturaStatus,
  perspectiva: PerspectivaCandidatura = "aluno"
): string {
  return ROTULOS[perspectiva]?.[status] ?? status;
}

// etapas em que o aluno ainda pode desistir (tudo menos os terminais)
export const STATUS_CANCELAVEIS: CandidaturaStatus[] = [
  "inscrito",
  "analise",
  "entrevista",
  "teste",
  "aprovado",
];

// monta o funil ordenado de uma vaga, garantindo inscrito 1ª e contratado última.
// sem etapas configuradas, devolve o funil completo padrão.
export function funilDaVaga(etapas?: string[] | null): CandidaturaStatus[] {
  const conhecidas = ETAPAS_CONFIG.map((e) => e.chave);
  if (!Array.isArray(etapas) || etapas.length === 0) return conhecidas;

  let lista = etapas.filter((e) =>
    conhecidas.includes(e as CandidaturaStatus)
  ) as CandidaturaStatus[];
  lista = [...new Set(lista)].filter((e) => e !== "inscrito" && e !== "contratado");
  return ["inscrito", ...lista, "contratado"];
}

// próxima etapa ao "avançar", dado o funil da vaga
export function proximaEtapaVaga(
  etapas: string[] | null | undefined,
  atual: CandidaturaStatus
): CandidaturaStatus | null {
  const funil = funilDaVaga(etapas);
  const i = funil.indexOf(atual);
  if (i === -1 || i === funil.length - 1) return null;
  return funil[i + 1];
}
