import * as XLSX from "xlsx";

// Gera e baixa a planilha modelo dos catálogos simples (Cursos, Habilidades).
// A importação lê só a primeira aba: coluna "nome" obrigatória e
// "identificador" opcional (gerado a partir do nome quando vazio).
// A aba de instruções fica em segundo lugar para não ser importada.
export function baixarModeloCatalogo(opcoes: {
  arquivo: string;
  aba: string;
  item: string;      // ex.: "curso", "habilidade"
  exemplo: string;   // ex.: "Informática"
}) {
  const { arquivo, aba, item, exemplo } = opcoes;

  const dados = XLSX.utils.aoa_to_sheet([["nome", "identificador"]]);
  dados["!cols"] = [{ wch: 40 }, { wch: 30 }];

  const instrucoes = XLSX.utils.aoa_to_sheet([
    [`Como preencher a planilha de ${aba.toLowerCase()}`],
    [],
    [`1. Preencha a aba "${aba}": uma linha por ${item}, a partir da linha 2.`],
    ['2. Coluna "nome" (obrigatória): o nome exibido no portal.'],
    ['3. Coluna "identificador" (opcional): deixe em branco para gerar automaticamente.'],
    [`   Exemplo: "${exemplo}" vira "${gerarIdentificador(exemplo)}".`],
    ["4. Não mude os títulos da linha 1 nem a ordem das abas."],
    ["5. Itens com nome ou identificador já cadastrado são ignorados."],
  ]);
  instrucoes["!cols"] = [{ wch: 90 }];

  const livro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(livro, dados, aba);
  XLSX.utils.book_append_sheet(livro, instrucoes, "Instruções");
  XLSX.writeFile(livro, arquivo);
}

// mesma regra do backend (src/utils/planilha.js)
function gerarIdentificador(nome: string) {
  return nome
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "_");
}
