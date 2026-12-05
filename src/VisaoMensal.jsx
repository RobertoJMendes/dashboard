// src/VisaoMensal.jsx
import { useState } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell, LabelList
} from 'recharts';

const CORES = ['#38bdf8', '#34d399', '#fbbf24', '#a78bfa', '#f472b6', '#94a3b8'];
const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function VisaoMensal({ dados, meses }) {
  const [mesSelecionado, setMesSelecionado] = useState(1);

  const mesObj = meses.find(m => m.num === mesSelecionado);
  const totalMes = dados.filter(d => d.mes === mesSelecionado).reduce((acc, d) => acc + d.valor, 0);

  const registrosMes = dados
    .filter(d => d.mes === mesSelecionado)
    .sort((a, b) => b.valor - a.valor)
    .map(item => {
      const pct = totalMes > 0 ? ((item.valor / totalMes) * 100).toFixed(1) : '0.0';
      return { ...item, pct, label: `${brl(item.valor)} (${pct}%)` };
    });

  const mediaAnualMensal = dados.reduce((acc, d) => acc + d.valor, 0) / 12;
  const maiorGasto = registrosMes[0] || { categoria: '-', valor: 0 };

  return (
    <>
      <div className="barra-mes">
        <label htmlFor="seletorMes"><strong>Selecione o mês:</strong></label>
        <select
          id="seletorMes"
          value={mesSelecionado}
          onChange={(e) => setMesSelecionado(Number(e.target.value))}
        >
          {meses.map(m => <option key={m.num} value={m.num}>{m.nome}</option>)}
        </select>
      </div>

      <div className="cards cards-4">
        <div className="card"><span>Total em {mesObj.nome}</span><strong>{brl(totalMes)}</strong></div>
        <div className="card"><span>Média Mensal (Ano)</span><strong>{brl(mediaAnualMensal)}</strong></div>
        <div className="card"><span>Diferença p/ Média</span><strong>{brl(totalMes - mediaAnualMensal)}</strong></div>
        <div className="card"><span>Maior Categoria</span><strong>{maiorGasto.categoria}</strong></div>
      </div>

      <div className="grid-inferior">
        <div className="tabela-wrapper" style={{ marginBottom: 0 }}>
          <table style={{ tableLayout: 'auto' }}>
            <thead>
              <tr><th>CATEGORIA</th><th>VALOR</th><th>% DO MÊS</th></tr>
            </thead>
            <tbody>
              {registrosMes.map(item => (
                <tr key={item.categoria}>
                  <td>{item.categoria}</td>
                  <td>{brl(item.valor)}</td>
                  <td>{item.pct}%</td>
                </tr>
              ))}
              <tr className="linha-total">
                <td>TOTAL</td>
                <td>{brl(totalMes)}</td>
                <td>100%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="painel">
          <h3>Distribuição — {mesObj.nome}</h3>
          <ResponsiveContainer width="100%" height={235}>
            <BarChart data={registrosMes} layout="vertical" margin={{ left: 15, right: 105, top: 4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" />
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="categoria" width={100} stroke="#cbd5e1" fontSize={11} />
              <Bar dataKey="valor" radius={[0, 4, 4, 0]} barSize={20}>
                {registrosMes.map((_, i) => <Cell key={i} fill={CORES[i % CORES.length]} />)}
                <LabelList dataKey="label" position="right" fill="#e2e8f0" fontSize={11} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
