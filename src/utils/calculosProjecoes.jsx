// src/utils/calculosProjecoes.js
export const CORES = ['#38bdf8', '#34d399', '#fbbf24', '#a78bfa', '#f472b6', '#94a3b8'];

export const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const NOMES_MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

// Calcula a taxa de crescimento anual composta (CAGR) histórica por categoria
export function calcularTaxasHistoricas(dados, anosDisponiveis) {
  const anosOrdenados = [...anosDisponiveis].sort((a, b) => a - b);
  const categorias = [...new Set(dados.map(d => d.categoria))];
  const taxas = {};

  if (anosOrdenados.length < 2) {
    categorias.forEach(cat => { taxas[cat] = 0; });
    return taxas;
  }

  const anoIni = anosOrdenados[0];
  const anoFim = anosOrdenados[anosOrdenados.length - 1];
  const nPeriodos = anoFim - anoIni;

  categorias.forEach(cat => {
    const valIni = dados.filter(d => d.ano === anoIni && d.categoria === cat).reduce((acc, d) => acc + d.valor, 0);
    const valFim = dados.filter(d => d.ano === anoFim && d.categoria === cat).reduce((acc, d) => acc + d.valor, 0);

    if (valIni > 0 && valFim > 0 && nPeriodos > 0) {
      const cagr = (Math.pow(valFim / valIni, 1 / nPeriodos) - 1) * 100;
      taxas[cat] = Math.max(-50, Math.min(100, Math.round(cagr * 10) / 10));
    } else {
      taxas[cat] = 0;
    }
  });

  return taxas;
}

export function simularProjecoes(dados, anosDisponiveis, horizonteAnos, taxasPorCategoria) {
  const anosOrdenados = [...anosDisponiveis].sort((a, b) => a - b);
  const ultimoAnoReal = anosOrdenados[anosOrdenados.length - 1] || new Date().getFullYear();
  const categorias = [...new Set(dados.map(d => d.categoria))];

  // Valores base do último ano real por categoria
  const baseUltimoAno = {};
  categorias.forEach(cat => {
    baseUltimoAno[cat] = dados
      .filter(d => d.ano === ultimoAnoReal && d.categoria === cat)
      .reduce((acc, d) => acc + d.valor, 0);
  });

  const totalUltimoReal = Object.values(baseUltimoAno).reduce((a, b) => a + b, 0);

  // Série histórica + anos projetados (com faixa otimista/conservadora de +/- 5%)
  const serieTrajetoria = anosOrdenados.map(ano => {
    const total = dados.filter(d => d.ano === ano).reduce((acc, d) => acc + d.valor, 0);
    return {
      ano: String(ano),
      real: Math.round(total * 100) / 100,
      projetado: ano === ultimoAnoReal ? Math.round(total * 100) / 100 : null,
      otimista: null,
      conservador: null
    };
  });

  const composicaoFinal = [];

  for (let passo = 1; passo <= horizonteAnos; passo++) {
    const anoFuturo = ultimoAnoReal + passo;
    let somaAno = 0;

    categorias.forEach(cat => {
      const taxa = (taxasPorCategoria[cat] ?? 0) / 100;
      const valProj = baseUltimoAno[cat] * Math.pow(1 + taxa, passo);
      somaAno += valProj;

      if (passo === horizonteAnos) {
        composicaoFinal.push({
          categoria: cat,
          valor: Math.round(valProj * 100) / 100
        });
      }
    });

    serieTrajetoria.push({
      ano: `${anoFuturo}*`,
      real: null,
      projetado: Math.round(somaAno * 100) / 100,
      otimista: Math.round(somaAno * 1.05 * 100) / 100,
      conservador: Math.round(somaAno * 0.95 * 100) / 100
    });
  }

  // Ordena composição do último ano projetado e calcula %
  const totalProjetadoFinal = composicaoFinal.reduce((acc, c) => acc + c.valor, 0);
  const composicaoOrdenada = composicaoFinal
    .sort((a, b) => b.valor - a.valor)
    .map((item, idx) => ({
      ...item,
      cor: CORES[idx % CORES.length],
      pct: totalProjetadoFinal > 0 ? ((item.valor / totalProjetadoFinal) * 100).toFixed(1) : '0.0'
    }));

  // Projeção mês a mês para o próximo ano (usando o peso sazonal histórico de cada mês)
  const totalGeralHistorico = dados.reduce((acc, d) => acc + d.valor, 0);
  const totalProximoAno = serieTrajetoria.find(s => s.ano === `${ultimoAnoReal + 1}*`)?.projetado || 0;

  const projecaoMensalProximoAno = NOMES_MESES.map((nome, idx) => {
    const mesNum = idx + 1;
    const somaMesHist = dados.filter(d => d.mes === mesNum).reduce((acc, d) => acc + d.valor, 0);
    const pesoMes = totalGeralHistorico > 0 ? somaMesHist / totalGeralHistorico : 1 / 12;
    return {
      mes: nome,
      valor: Math.round(totalProximoAno * pesoMes * 100) / 100
    };
  });

  const diffFinal = totalProjetadoFinal - totalUltimoReal;
  const varFinalPct = totalUltimoReal > 0 ? (diffFinal / totalUltimoReal) * 100 : 0;

  return {
    ultimoAnoReal,
    anoAlvo: ultimoAnoReal + horizonteAnos,
    totalUltimoReal,
    totalProjetadoFinal,
    diffFinal,
    varFinalPct,
    serieTrajetoria,
    composicaoOrdenada,
    projecaoMensalProximoAno,
    maiorCategoriaFutura: composicaoOrdenada[0] || { categoria: '-', pct: '0.0' }
  };
}
