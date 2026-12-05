// src/utils/calculosMensais.js
export const CORES = ['#38bdf8', '#34d399', '#fbbf24', '#a78bfa', '#f472b6', '#94a3b8'];

export const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function calcularResumoMensal(dados, meses, mesSelecionado, categoriaFocada) {
  const mesObj = meses.find(m => m.num === mesSelecionado) || meses[0];
  const mesAnteriorNum = mesSelecionado > 1 ? mesSelecionado - 1 : null;

  const totalMes = dados
    .filter(d => d.mes === mesSelecionado)
    .reduce((acc, d) => acc + d.valor, 0);

  const totalMesAnterior = mesAnteriorNum
    ? dados.filter(d => d.mes === mesAnteriorNum).reduce((acc, d) => acc + d.valor, 0)
    : 0;

  const variacaoTotalMes = mesAnteriorNum && totalMesAnterior > 0
    ? ((totalMes - totalMesAnterior) / totalMesAnterior) * 100
    : null;

  const registrosMes = dados
    .filter(d => d.mes === mesSelecionado)
    .sort((a, b) => b.valor - a.valor)
    .map((item, idx) => {
      const pctNum = totalMes > 0 ? (item.valor / totalMes) * 100 : 0;

      const regAnt = mesAnteriorNum
        ? dados.find(d => d.mes === mesAnteriorNum && d.categoria === item.categoria)
        : null;
      const valAnt = regAnt ? regAnt.valor : 0;
      const varPct = mesAnteriorNum && valAnt > 0
        ? ((item.valor - valAnt) / valAnt) * 100
        : null;

      const mediaCat = dados
        .filter(d => d.categoria === item.categoria)
        .reduce((acc, d) => acc + d.valor, 0) / 12;

      return {
        ...item,
        cor: CORES[idx % CORES.length],
        pctNum,
        pct: pctNum.toFixed(1),
        varPct,
        mediaCat
      };
    });

  const mediaAnualMensal = dados.reduce((acc, d) => acc + d.valor, 0) / 12;
  const maiorGasto = registrosMes[0] || { categoria: '-', valor: 0, pct: '0.0' };
  const categoriaAtiva = categoriaFocada || maiorGasto.categoria;

  const mediaCategoriaAtiva = dados
    .filter(d => d.categoria === categoriaAtiva)
    .reduce((acc, d) => acc + d.valor, 0) / 12;

  const historicoCategoria = meses.map(m => {
    const reg = dados.find(d => d.mes === m.num && d.categoria === categoriaAtiva);
    return {
      mesNum: m.num,
      nome: m.nome.slice(0, 3),
      nomeCompleto: m.nome,
      valor: reg ? reg.valor : 0
    };
  });

  return {
    mesObj,
    totalMes,
    variacaoTotalMes,
    registrosMes,
    mediaAnualMensal,
    maiorGasto,
    categoriaAtiva,
    mediaCategoriaAtiva,
    historicoCategoria
  };
}
