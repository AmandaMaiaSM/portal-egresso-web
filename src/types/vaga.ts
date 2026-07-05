// Vaga com o detalhamento rico (usada nos cards e no modal de detalhe).
export interface VagaDetalhe {
  id: number;
  titulo: string;
  descricao: string | null;
  curso: string | null;
  setor: string | null;
  modalidade: string | null;
  salario_min: number | null;
  salario_max: number | null;
  salario_combinar: boolean;
  carga_horaria: string | null;
  vagas_quantidade: number | null;
  requisitos: string | null;
  beneficios: string | null;
  data_fim: string | null;
  empresa?: { id?: number; nome: string };
  habilidadesRel?: { id: number; nome: string }[];
}
