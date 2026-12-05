// src/pages/ProjecoesAnos.jsx
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, RotateCcw } from 'lucide-react';
import { calcularTaxasHistoricas, simularProjecoes, brl } from '../utils/calculosProjecoes';
import { GraficoTrajetoria, GraficoMensalFuturo, GraficoMixFuturo } from '../components/GraficosProjecoes';

export default function ProjecoesAnos({ dados, anosDisponiveis }) {
  const taxasIniciais = useMemo(
    () => calcularTaxasHistoricas(dados, anosDisponiveis),
    [dados, anosDisponiveis]
  );

  const [horizonte, setHorizonte] = useState(3);
  const [ajustesManuais, setAjustesManuais] = useState({});

  const taxasAtivas = { ...taxasIniciais, ...ajustesManuais };
  const categorias = Object.keys(taxasIniciais);

  const {
    ultimoAnoReal, anoAlvo, totalProjetadoFinal, diffFinal, varFinalPct,
    serieTrajetoria, composicaoOrdenada, projecaoMensalProximoAno, maiorCategoriaFutura
  } = simularProjecoes(dados, anosDisponiveis, horizonte, taxasAtivas);

  const alterarTaxa = (cat, novoValor) => {
    setAjustesManuais(prev => ({ ...prev, [cat]: Number(novoValor) }));
  };

  return (
    <>
      <header>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link to="/avaliacao" className="aba" style={{ border: '1px solid var(--border)' }}>
            ← Voltar para Histórico
          </Link>
          <h1 style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} color="#34d399" /> Simulador de Projeções ({ultimoAnoReal + 1} – {anoAlvo})
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="subtitulo">Horizonte:</span>
          <div className="abas">
            {[1, 3, 5].map(anos => (
              <button
                key={anos}
                className={horizonte === anos ? 'aba ativa' : 'aba'}
                onClick={() => setHorizonte(anos)}
              >
                +{anos} {anos === 1 ? 'Ano' : 'Anos'}
              </button>
            ))}
          </div>
          {Object.keys(ajustesManuais).length > 0 && (
            <button
              className="btn-excluir"
              onClick={() => setAjustesManuais({})}
              title="Restaurar tendência histórica automática"
              style={{ gap: '5px', fontSize: '0.75rem', padding: '5px 9px' }}
            >
              <RotateCcw size={13} /> Resetar
            </button>
          )}
        </div>
      </header>

      <div className="cards cards-4">
        <div className="card">
          <span>Projeção em {anoAlvo}</span>
          <strong style={{ color: '#34d399' }}>{brl(totalProjetadoFinal)}</strong>
        </div>
        <div className="card">
          <span>Variação vs {ultimoAnoReal}</span>
          <strong style={{ color: diffFinal >= 0 ? '#34d399' : '#fbbf24' }}>
            {diffFinal >= 0 ? '+' : ''}{brl(diffFinal)} ({varFinalPct >= 0 ? '+' : ''}{varFinalPct.toFixed(1)}%)
          </strong>
        </div>
        <div className="card">
          <span>Média Mensal em {anoAlvo}</span>
          <strong>{brl(totalProjetadoFinal / 12)}</strong>
        </div>
        <div className="card">
          <span>Maior Peso Futuro</span>
          <strong>{maiorCategoriaFutura.categoria} ({maiorCategoriaFutura.pct}%)</strong>
        </div>
      </div>

      <div className="grid-inferior" style={{ gridTemplateColumns: '320px 1fr' }}>
        <div className="painel" style={{ justifyContent: 'space-between', overflowY: 'auto' }}>
          <div>
            <h3 style={{ margin: '0 0 2px 0' }}>Premissas Anuais (% a.a.)</h3>
            <span className="subtitulo">Ajuste o ritmo de cada categoria</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: '10px 0' }}>
            {categorias.map(cat => {
              const valorTaxa = taxasAtivas[cat] ?? 0;
              return (
                <div key={cat} style={{ background: 'var(--bg)', padding: '8px 10px', borderRadius: '6px', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600, color: '#e2e8f0' }}>{cat}</span>
                    <span style={{ fontWeight: 700, color: valorTaxa >= 0 ? '#34d399' : '#fbbf24' }}>
                      {valorTaxa > 0 ? '+' : ''}{valorTaxa.toFixed(1)}% / ano
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-50"
                    max="100"
                    step="0.5"
                    value={valorTaxa}
                    onChange={(e) => alterarTaxa(cat, e.target.value)}
                    style={{ width: '100%', accentColor: '#38bdf8', cursor: 'pointer' }}
                  />
                </div>
              );
            })}
          </div>

          <span className="subtitulo" style={{ fontSize: '0.7rem', textAlign: 'center' }}>
            * Valores iniciais calculados pela tendência histórica (CAGR).
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minHeight: 0 }}>
          <GraficoTrajetoria serieTrajetoria={serieTrajetoria} />

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '10px', flex: 1, minHeight: 0 }}>
            <GraficoMensalFuturo dadosMensais={projecaoMensalProximoAno} proximoAno={ultimoAnoReal + 1} />
            <GraficoMixFuturo composicaoOrdenada={composicaoOrdenada} anoAlvo={anoAlvo} />
          </div>
        </div>
      </div>
    </>
  );
}
