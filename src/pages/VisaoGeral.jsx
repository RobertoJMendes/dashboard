// src/VisaoGeral.jsx
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  Cell, LabelList
} from 'recharts';

const CORES = ['#38bdf8', '#34d399', '#fbbf24', '#a78bfa', '#f472b6', '#94a3b8'];
const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function VisaoGeral({ dados, meses, ano }) {
  const categorias = [...new Set(dados.map(d => d.categoria))];
  const totalAnual = dados.reduce((acc, d) => acc + d.valor, 0);

  const dadosMensais = meses.map(m => {
    const total = dados.filter(d => d.mes === m.num).reduce((acc, d) => acc + d.valor, 0);
    return { nome: m.nome.slice(0, 3), nomeCompleto: m.nome, total };
  });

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
      <div className="cards">
        <div className="card"><span>Total Anual ({ano})</span><strong>{brl(totalAnual)}</strong></div>
        <div className="card"><span>Média Mensal</span><strong>{brl(totalAnual / 12)}</strong></div>
        <div className="card"><span>Média Trimestral</span><strong>{brl(totalAnual / 4)}</strong></div>
        <div className="card"><span>Média Quadrimestral</span><strong>{brl(totalAnual / 3)}</strong></div>
        <div className="card"><span>Média Semestral</span><strong>{brl(totalAnual / 2)}</strong></div>
      </div>

      <div className="tabela-wrapper">
        <table>
          <thead>
            <tr>
              <th>CATEGORIA</th>
              {meses.map(m => <th key={m.num}>{m.nome.slice(0, 3)}</th>)}
              <th>TOTAL</th>
            </tr>
          </thead>
          <tbody>
            {categorias.map(cat => {
              const somaCat = dados.filter(d => d.categoria === cat).reduce((acc, d) => acc + d.valor, 0);
              return (
                <tr key={cat}>
                  <td title={cat}>{cat}</td>
                  {meses.map(m => {
                    const reg = dados.find(d => d.categoria === cat && d.mes === m.num);
                    return <td key={m.num}>{brl(reg ? reg.valor : 0)}</td>;
                  })}
                  <td className="col-total">{brl(somaCat)}</td>
                </tr>
              );
            })}
            <tr className="linha-total">
              <td>TOTAL</td>
              {dadosMensais.map(m => <td key={m.nome}>{brl(m.total)}</td>)}
              <td className="col-total">{brl(totalAnual)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid-inferior">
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

        <div className="painel">
          <h3>Evolução Mensal (Jan - Dez)</h3>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={dadosMensais}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
              <XAxis dataKey="nome" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} width={45} />
              <Tooltip
                formatter={(v) => brl(v)}
                labelFormatter={(_, p) => p[0]?.payload?.nomeCompleto}
                cursor={false}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '6px', fontSize: '12px' }}
              />
              <Bar dataKey="total" fill="#38bdf8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
