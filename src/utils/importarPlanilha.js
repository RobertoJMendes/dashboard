//src/utils/importarPlanilha.js
import * as XLSX from 'xlsx';

const MAPA_MESES = {
  'JANEIRO': 1, 'FEVEREIRO': 2, 'MARÇO': 3,
  'ABRIL': 4, 'MAIO': 5, 'JUNHO': 6,
  'JULHO': 7, 'AGOSTO': 8, 'SETEMBRO': 9,
  'OUTUBRO': 10, 'NOVEMBRO': 11, 'DEZEMBRO': 12
};

const RENOMEAR_CATEGORIAS = {
  'ICARO & EMILIA': 'FAMILY'
};

export async function processarArquivoXlsx(entrada) {
  const bytes = typeof entrada.arrayBuffer === 'function'
    ? await entrada.arrayBuffer()
    : entrada;

  const workbook = XLSX.read(bytes, { type: 'array' });
  const lancamentos = [];

  for (const nomeAba of workbook.SheetNames) {
    const planilha = workbook.Sheets[nomeAba];
    const linhas = XLSX.utils.sheet_to_json(planilha, { header: 1, raw: true, defval: null })
      .filter(l => l.some(c => c !== null && c !== ''));

    let mesesAtuais = [];
    let anoAtual = parseInt(nomeAba) || new Date().getFullYear();

    for (const linha of linhas) {
      let categoria = String(linha[0] || '').trim().toUpperCase();

      if (/^\d{4}\/\d$/.test(categoria)) {
        anoAtual = parseInt(categoria.split('/')[0]);
        mesesAtuais = [
          String(linha[1] || '').trim().toUpperCase(),
          String(linha[2] || '').trim().toUpperCase(),
          String(linha[3] || '').trim().toUpperCase()
        ];
        continue;
      }

      if (String(linha[1] || '').trim().toUpperCase() === 'REAL') {
        break;
      }

      if (!categoria || categoria === 'TOTAL' || mesesAtuais.length === 0) {
        continue;
      }

      categoria = RENOMEAR_CATEGORIAS[categoria] || categoria;

      mesesAtuais.forEach((mesNome, index) => {
        const valorBruto = Number(linha[index + 1]) || 0;
        const valorArredondado = Math.round(valorBruto * 100) / 100;

        lancamentos.push({
          ano: anoAtual,
          mes: MAPA_MESES[mesNome] || (index + 1),
          mes_nome: mesNome,
          categoria,
          valor: valorArredondado
        });
      });
    }
  }

  return lancamentos;
}
