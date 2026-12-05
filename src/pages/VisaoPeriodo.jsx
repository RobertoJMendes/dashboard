// src/VisaoPeriodo.jsx
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  Cell, LabelList
} from 'recharts';

const CORES = ['#38bdf8', '#34d399', '#fbbf24', '#a78bfa', '#f472b6', '#94a3b8'];
const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const CONFIG_PERIODOS = {
  trimestral: {
    titulo: 'Trimestre',
    grupos: [
      { id: '1º TRI', nome: '1º Trimestre (Jan-Mar)', meses: [1, 2, 3] },
      { id: '2º TRI', nome: '2º Trimestre (Abr-Jun)', meses: [4, 5, 6] },
      { id: '3º TRI', nome: '3º Trimestre (Jul-Set)', meses: [7, 8, 9] },
      { id: '4º TRI', nome: '4º Trimestre (Out-Dez)', meses: [10, 11, 12] }
    ]
  },
  quadrimestral: {
    titulo: 'Quadrimestre',
    grupos: [
      { id: '1º QUAD', nome: '1º Quadrimestre (Jan-Abr)', meses: [1, 2, 3, 4] },
      { id: '2º QUAD', nome: '2º Quadrimestre (Mai-Ago)', meses: [5, 6, 7, 8] },
      { id: '3º QUAD', nome: '3º Quadrimestre (Set-Dez)', meses: [9, 10, 11, 12] }
    ]
  },
  semestral: {
    titulo: 'Semestre',
    grupos: [
      { id: '1º SEM', nome: '1º Semestre (Jan-Jun)', meses: [1, 2, 3, 4, 5, 6] },
      { id: '2º SEM', nome: '2º Semestre (Jul-Dez)', meses: [7, 8, 9, 10, 11, 12] }
    ]
  }
};

export default function VisaoPeriodo({ dados, tipo, ano }) {
  const config = CONFIG_PERIODOS[tipo];
  const categorias = [...new Set(dados.map(d => d.categoria))];
  const totalAnual = dados.reduce((acc, d) => acc + d.valor, 0);

  const totaisPorGrupo = config.grupos.map(g => {
    const total = dados
      .filter(d => g.meses.includes(d.mes))
      .reduce((acc, d) => acc + d.valor, 0);
    return { ...g, total: Math.round(total * 100) / 100 };
  });

  const mediaPeriodo = totalAnual / config.grupos.length;
  const maiorPeriodo = [...totaisPorGrupo].sort((a, b) => b.total - a.total)[0];
  const menorPeriodo = [...totaisPorGrupo].sort((a, b) => a.total - b.total)[0];

  const dadosCategorias = categorias
    .map(cat => {
      const total = dados.filter(d => d.categoria === cat).reduce((acc, d) => acc + d.valor, 0);
      const pct = totalAnual > 0 ? ((total / totalAnual) * 100).toFixed(1) : '0.0';
      return {
        name: cat,
        value: Math.round(total * 100) / 100,
        label: `${brl(total)} (${pct}%)`
      };
    })
    .sort((a, b) => b.value - a.value);

  return (
    <>
      <div className="cards cards-4">
        <div className="card"><span>Total Anual ({ano})</span><strong>{brl(totalAnual)}</strong></div>
        <div className="card"><span>Média por {config.titulo}</span><strong>{brl(mediaPeriodo)}</strong></div>
        <div className="card"><span>Maior ({maiorPeriodo.id})</span><strong>{brl(maiorPeriodo.total)}</strong></div>
        <div className="card"><span>Menor ({menorPeriodo.id})</span><strong>{brl(menorPeriodo.total)}</strong></div>
      </div>

      <div className="tabela-wrapper">
        <table>
          <thead>
            <tr>
              <th>CATEGORIA</th>
              {config.grupos.map(g => <th key={g.id}>{g.nome}</th>)}
              <th>MÉDIA / {config.titulo.toUpperCase()}</th>
              <th>TOTAL ANO</th>
            </tr>
          </thead>
          <tbody>
            {categorias.map(cat => {
              const somaCat = dados.filter(d => d.categoria === cat).reduce((acc, d) => acc + d.valor, 0);
              return (
                <tr key={cat}>
                  <td>{cat}</td>
                  {config.grupos.map(g => {
                    const val = dados
                      .filter(d => d.categoria === cat && g.meses.includes(d.mes))
                      .reduce((acc, d) => acc + d.valor, 0);
                    return <td key={g.id}>{brl(val)}</td>;
                  })}
                  <td>{brl(somaCat / config.grupos.length)}</td>
                  <td className="col-total">{brl(somaCat)}</td>
                </tr>
              );
            })}
            <tr className="linha-total">
              <td>TOTAL</td>
              {totaisPorGrupo.map(g => <td key={g.id}>{brl(g.total)}</td>)}
              <td>{brl(mediaPeriodo)}</td>
              <td className="col-total">{brl(totalAnual)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid-inferior">
        <div className="painel">
          <h3>Comparativo por {config.titulo}</h3>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={totaisPorGrupo}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
              <XAxis dataKey="id" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} width={50} />
              <Tooltip
                formatter={(v) => brl(v)}
                labelFormatter={(_, p) => p[0]?.payload?.nome}
                cursor={false}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '6px', fontSize: '12px' }}
              />
              <Bar dataKey="total" fill="#38bdf8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="painel">
          <h3>Participação Anual por Categoria (Ranking)</h3>
          <ResponsiveContainer width="100%" height={235}>
            <BarChart data={dadosCategorias} layout="vertical" margin={{ left: 15, right: 105, top: 4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" />
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={100} stroke="#cbd5e1" fontSize={11} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                {dadosCategorias.map((_, i) => <Cell key={i} fill={CORES[i % CORES.length]} />)}
                <LabelList dataKey="label" position="right" fill="#e2e8f0" fontSize={11} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
