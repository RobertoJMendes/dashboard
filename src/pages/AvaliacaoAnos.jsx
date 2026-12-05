// src/pages/AvaliacaoAnos.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Upload, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { calcularDadosHistoricos, brl, CORES } from '../utils/calculosHistorico';

export default function AvaliacaoAnos({ dados, anosDisponiveis, onAbrirImportacao, onRemoverAno }) {
  const [categoriaFocada, setCategoriaFocada] = useState(null);

  const {
    anosOrdenados, totalGeral, mediaPorAno, melhorAno,
    tabelaCategorias, evolucaoEmpilhada, sazonalidadeMensal,
    primeiroAno, ultimoAno
  } = calcularDadosHistoricos(dados, anosDisponiveis, categoriaFocada);

  const renderVar = (pct) => {
    if (pct === null) return <span style={{ color: '#64748b' }}>—</span>;
    const pos = pct >= 0;
    return (
      <span style={{ color: pos ? '#34d399' : '#fbbf24', fontWeight: 600 }}>
        {pos ? '▲ +' : '▼ '}{pct.toFixed(1)}%
      </span>
    );
  };

  return (
    <>
      <header>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link to="/" className="aba" style={{ border: '1px solid var(--border)' }}>
            ← Início
          </Link>
          <h1 style={{ margin: 0 }}>Avaliação Multi-Anual ({anosOrdenados.join(' – ')})</h1>
          <Link
            to="/avaliacao/projecoes"
            className="btn-importar"
            style={{ textDecoration: 'none' }}
          >
            <TrendingUp size={14} /> Projeções
          </Link>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <Link to="/dashboard" className="aba ativa">
            Ir para Painel Detalhado →
          </Link>
          <button className="btn-importar" onClick={onAbrirImportacao}>
            <Upload size={14} /> Importar .xlsx
          </button>
        </div>
      </header>

      <div className="cards cards-4">
        <div className="card"><span>Acumulado ({anosOrdenados.length} Anos)</span><strong>{brl(totalGeral)}</strong></div>
        <div className="card"><span>Média Anual Histórica</span><strong>{brl(mediaPorAno)}</strong></div>
        <div className="card"><span>Ano de Maior Volume</span><strong>{melhorAno.ano} ({brl(melhorAno.total)})</strong></div>
        <div className="card"><span>Média Mensal Histórica</span><strong>{brl(mediaPorAno / 12)}</strong></div>
      </div>

      <div className="tabela-wrapper">
        <table>
          <thead>
            <tr>
              <th>CATEGORIA</th>
              {anosOrdenados.map(a => (
                <th key={a}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <span>{a}</span>
                    <button
                      className="btn-excluir"
                      onClick={() => onRemoverAno(a)}
                      title={`Excluir ano ${a}`}
                      style={{ padding: '2px 4px', border: 'none', background: 'transparent' }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </th>
              ))}
              <th>MÉDIA / ANO</th>
              <th>ACUMULADO</th>
              {anosOrdenados.length > 1 && <th>{primeiroAno} → {ultimoAno}</th>}
            </tr>
          </thead>
          <tbody>
            {tabelaCategorias.map(item => {
              const ativa = categoriaFocada === item.categoria;
              return (
                <tr
                  key={item.categoria}
                  onClick={() => setCategoriaFocada(ativa ? null : item.categoria)}
                  style={{ cursor: 'pointer', backgroundColor: ativa ? 'rgba(56, 189, 248, 0.14)' : undefined }}
                >
                  <td style={{ display: 'flex', alignItems: 'center', gap: '7px', borderRight: 'none' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.cor }} />
                    <span style={{ color: ativa ? 'var(--primary)' : '#e2e8f0' }}>{item.categoria}</span>
                  </td>
                  {anosOrdenados.map(a => {
                    const val = dados.filter(d => d.categoria === item.categoria && d.ano === a).reduce((acc, d) => acc + d.valor, 0);
                    return <td key={a}>{brl(val)}</td>;
                  })}
                  <td>{brl(item.mediaAnual)}</td>
                  <td className="col-total">{brl(item.somaCat)}</td>
                  {anosOrdenados.length > 1 && <td>{renderVar(item.varGeralPct)}</td>}
                </tr>
              );
            })}
            <tr className="linha-total">
              <td>TOTAL</td>
              {evolucaoEmpilhada.map(item => (
                <td key={item.ano}>
                  {brl(item.total)}{' '}
                  {item.varPct !== null && (
                    <small style={{ fontSize: '0.68rem', color: item.varPct >= 0 ? '#34d399' : '#fbbf24' }}>
                      ({item.varPct >= 0 ? '+' : ''}{item.varPct.toFixed(1)}%)
                    </small>
                  )}
                </td>
              ))}
              <td>{brl(mediaPorAno)}</td>
              <td className="col-total">{brl(totalGeral)}</td>
              {anosOrdenados.length > 1 && <td>—</td>}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid-inferior">
        <div className="painel" style={{ justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0 }}>Composição Anual por Categoria</h3>
          <div style={{ flex: 1, minHeight: '205px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={evolucaoEmpilhada} margin={{ top: 12, right: 15, left: 5, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="ano" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={10} width={48} />
                <Tooltip
                  formatter={(v) => brl(v)}
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '6px', fontSize: '11px' }}
                />
                {tabelaCategorias.map(cat => (
                  <Bar
                    key={cat.categoria}
                    dataKey={cat.categoria}
                    stackId="a"
                    fill={cat.cor}
                    barSize={52}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="painel" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0 }}>
              Curva Mensal por Ano {categoriaFocada && <span style={{ color: 'var(--primary)' }}>({categoriaFocada})</span>}
            </h3>
            {categoriaFocada && (
              <button
                onClick={() => setCategoriaFocada(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--muted)', fontSize: '0.72rem', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Limpar filtro
              </button>
            )}
          </div>
          <div style={{ flex: 1, minHeight: '205px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sazonalidadeMensal} margin={{ top: 12, right: 15, left: 5, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="mes" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={10} width={48} />
                <Tooltip
                  formatter={(v) => brl(v)}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '6px', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                {anosOrdenados.map((ano, idx) => (
                  <Line
                    key={ano}
                    type="monotone"
                    dataKey={String(ano)}
                    stroke={CORES[idx % CORES.length]}
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
