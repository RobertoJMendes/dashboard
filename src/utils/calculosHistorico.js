// src/utils/calculosHistorico.js
export const CORES = ['#38bdf8', '#34d399', '#fbbf24', '#a78bfa', '#f472b6', '#94a3b8'];

export const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const NOMES_MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export function calcularDadosHistoricos(dados, anosDisponiveis, categoriaFocada) {
  const anosOrdenados = [...anosDisponiveis].sort((a, b) => a - b);
  const categorias = [...new Set(dados.map(d => d.categoria))];
  const totalGeral = dados.reduce((acc, d) => acc + d.valor, 0);

  const primeiroAno = anosOrdenados[0];
  const ultimoAno = anosOrdenados[anosOrdenados.length - 1];

  // Tabela por categoria com variação do primeiro ao último ano
  const tabelaCategorias = categorias
    .map((cat, idx) => {
      const somaCat = dados.filter(d => d.categoria === cat).reduce((acc, d) => acc + d.valor, 0);
      const valInicial = dados.filter(d => d.categoria === cat && d.ano === primeiroAno).reduce((acc, d) => acc + d.valor, 0);
      const valFinal = dados.filter(d => d.categoria === cat && d.ano === ultimoAno).reduce((acc, d) => acc + d.valor, 0);
      const varGeralPct = anosOrdenados.length > 1 && valInicial > 0
        ? ((valFinal - valInicial) / valInicial) * 100
        : null;

      return {
        categoria: cat,
        cor: CORES[idx % CORES.length],
        somaCat,
        mediaAnual: somaCat / (anosOrdenados.length || 1),
        varGeralPct
      };
    })
    .sort((a, b) => b.somaCat - a.somaCat);

  // Dados para gráfico empilhado por ano
  const evolucaoEmpilhada = anosOrdenados.map((ano, idx) => {
    const obj = { ano: String(ano) };
    let totalAno = 0;

    categorias.forEach(cat => {
      const val = dados.filter(d => d.ano === ano && d.categoria === cat).reduce((acc, d) => acc + d.valor, 0);
      obj[cat] = Math.round(val * 100) / 100;
      totalAno += val;
    });

    const anoAnt = idx > 0 ? anosOrdenados[idx - 1] : null;
    const totalAnt = anoAnt ? dados.filter(d => d.ano === anoAnt).reduce((acc, d) => acc + d.valor, 0) : 0;
    obj.total = Math.round(totalAno * 100) / 100;
    obj.varPct = anoAnt && totalAnt > 0 ? ((totalAno - totalAnt) / totalAnt) * 100 : null;

    return obj;
  });

  // Dados para gráfico de sazonalidade mensal (linhas sobrepostas por ano)
  const sazonalidadeMensal = NOMES_MESES.map((nome, i) => {
    const mesNum = i + 1;
    const ponto = { mes: nome };
    anosOrdenados.forEach(ano => {
      const filtrado = dados.filter(d =>
        d.ano === ano &&
        d.mes === mesNum &&
        (!categoriaFocada || d.categoria === categoriaFocada)
      );
      ponto[String(ano)] = Math.round(filtrado.reduce((acc, d) => acc + d.valor, 0) * 100) / 100;
    });
    return ponto;
  });

  const mediaPorAno = anosOrdenados.length > 0 ? totalGeral / anosOrdenados.length : 0;
  const melhorAno = [...evolucaoEmpilhada].sort((a, b) => b.total - a.total)[0] || { ano: '-', total: 0 };

  return {
    anosOrdenados,
    categorias,
    totalGeral,
    mediaPorAno,
    melhorAno,
    tabelaCategorias,
    evolucaoEmpilhada,
    sazonalidadeMensal,
    primeiroAno,
    ultimoAno
  };
}
