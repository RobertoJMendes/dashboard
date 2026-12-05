// src/pages/VisaoMensal.jsx
import { useState } from 'react';
import { calcularResumoMensal, brl } from '../utils/calculosMensais';
import { GraficoTendencia, GraficoComposicao } from '../components/GraficosMensais';

export default function VisaoMensal({ dados, meses, ano }) {
  const [mesSelecionado, setMesSelecionado] = useState(1);
  const [categoriaFocada, setCategoriaFocada] = useState(null);

  const {
    mesObj, totalMes, variacaoTotalMes, registrosMes,
    mediaAnualMensal, maiorGasto, categoriaAtiva,
    mediaCategoriaAtiva, historicoCategoria
  } = calcularResumoMensal(dados, meses, mesSelecionado, categoriaFocada);

  const renderVariacao = (pct) => {
    if (pct === null) return <span style={{ color: '#64748b' }}>—</span>;
    const positivo = pct > 0;
    return (
      <span style={{ color: positivo ? '#fbbf24' : '#34d399', fontWeight: 600 }}>
        {positivo ? '▲ +' : '▼ '}{pct.toFixed(1)}%
      </span>
    );
  };

  return (
    <>
      <div className="barra-mes" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label htmlFor="seletorMes"><strong>Período ({ano}):</strong></label>
          <button
            className="aba"
            disabled={mesSelecionado === 1}
            onClick={() => setMesSelecionado(m => Math.max(1, m - 1))}
            style={{ border: '1px solid var(--border)', opacity: mesSelecionado === 1 ? 0.35 : 1 }}
          >
            ◀
          </button>
          <select
            id="seletorMes"
            value={mesSelecionado}
            onChange={(e) => setMesSelecionado(Number(e.target.value))}
          >
            {meses.map(m => <option key={m.num} value={m.num}>{m.nome}</option>)}
          </select>
          <button
            className="aba"
            disabled={mesSelecionado === 12}
            onClick={() => setMesSelecionado(m => Math.min(12, m + 1))}
            style={{ border: '1px solid var(--border)', opacity: mesSelecionado === 12 ? 0.35 : 1 }}
          >
            ▶
          </button>
        </div>
        <span className="subtitulo">Clique em uma categoria para ver a tendência anual</span>
      </div>

      <div className="cards" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="card">
          <span>Total em {mesObj.nome}</span>
          <strong>
            {brl(totalMes)}{' '}
            {variacaoTotalMes !== null && (
              <small style={{ fontSize: '0.78rem', fontWeight: 600, color: variacaoTotalMes > 0 ? '#fbbf24' : '#34d399' }}>
                ({variacaoTotalMes > 0 ? '+' : ''}{variacaoTotalMes.toFixed(1)}% vs mês ant.)
              </small>
            )}
          </strong>
        </div>
        <div className="card">
          <span>Média Mensal ({ano})</span>
          <strong>{brl(mediaAnualMensal)}</strong>
        </div>
        <div className="card">
          <span>Maior Peso no Mês</span>
          <strong>{maiorGasto.categoria} ({maiorGasto.pct}%)</strong>
        </div>
      </div>

      <div className="grid-inferior" style={{ gridTemplateColumns: '1.35fr 1fr' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minHeight: 0 }}>
          <div className="tabela-wrapper" style={{ marginBottom: 0 }}>
            <table style={{ tableLayout: 'auto' }}>
              <thead>
                <tr>
                  <th>CATEGORIA</th>
                  <th>VALOR</th>
                  <th style={{ width: '125px' }}>PARTICIPAÇÃO</th>
                  <th>VS ANT.</th>
                  <th>MÉDIA ANO</th>
                </tr>
              </thead>
              <tbody>
                {registrosMes.map(item => {
                  const ativa = item.categoria === categoriaAtiva;
                  return (
                    <tr
                      key={item.categoria}
                      onClick={() => setCategoriaFocada(item.categoria)}
                      style={{ cursor: 'pointer', backgroundColor: ativa ? 'rgba(56, 189, 248, 0.14)' : undefined }}
                    >
                      <td style={{ display: 'flex', alignItems: 'center', gap: '8px', borderRight: 'none' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.cor }} />
                        <span style={{ color: ativa ? 'var(--primary)' : '#f1f5f9' }}>{item.categoria}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{brl(item.valor)}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <div style={{ flex: 1, height: '6px', background: '#0f172a', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: `${item.pctNum}%`, height: '100%', background: item.cor }} />
                          </div>
                          <span style={{ fontSize: '0.72rem', minWidth: '36px' }}>{item.pct}%</span>
                        </div>
                      </td>
                      <td>{renderVariacao(item.varPct)}</td>
                      <td style={{ color: 'var(--muted)' }}>{brl(item.mediaCat)}</td>
                    </tr>
                  );
                })}
                <tr className="linha-total">
                  <td>TOTAL DO MÊS</td>
                  <td>{brl(totalMes)}</td>
                  <td style={{ textAlign: 'right' }}>100%</td>
                  <td>{renderVariacao(variacaoTotalMes)}</td>
                  <td>{brl(mediaAnualMensal)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <GraficoTendencia
            historicoCategoria={historicoCategoria}
            categoriaAtiva={categoriaAtiva}
            mediaCategoriaAtiva={mediaCategoriaAtiva}
            onSelecionarMes={setMesSelecionado}
          />
        </div>

        <GraficoComposicao
          registrosMes={registrosMes}
          mesNome={mesObj.nome}
          categoriaAtiva={categoriaAtiva}
          onFocarCategoria={setCategoriaFocada}
        />
      </div>
    </>
  );
}
