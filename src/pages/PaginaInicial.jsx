// src/PaginaInicial.jsx
import { Link } from 'react-router-dom';

const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function PaginaInicial({ dados, anosDisponiveis, onAbrirImportacao }) {
  const totalHistorico = dados.reduce((acc, d) => acc + d.valor, 0);
  const ultimoAno = anosDisponiveis[0] || '-';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', gap: '28px' }}>
      <div style={{ textAlign: 'center', maxWidth: '600px' }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '8px', display: 'block' }}>
          Controle Financeiro
        </h1>
        <p className="subtitulo" style={{ fontSize: '0.95rem', margin: 0 }}>
          Escolha o modo de visualização dos seus dados ({anosDisponiveis.length} anos registrados: {anosDisponiveis.slice().reverse().join(', ')})
        </p>
      </div>

      {/* Duas derivações principais */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', width: '100%', maxWidth: '860px' }}>
        
        {/* Derivação 1: Avaliação dos Anos Existentes */}
        <Link
          to="/avaliacao"
          style={{
            textDecoration: 'none', color: 'inherit', background: 'var(--card)',
            border: '1px solid var(--border)', borderRadius: '12px', padding: '26px',
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            transition: '0.2s'
          }}
        >
          <div>
            <span style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 700, textTransform: 'uppercase' }}>
              Visão Macro • Histórico
            </span>
            <h2 style={{ margin: '8px 0 10px 0', fontSize: '1.3rem', color: '#f8fafc' }}>
              Avaliação dos Anos Existentes
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', lineHeight: 1.5, margin: 0 }}>
              Compare o desempenho entre {anosDisponiveis.slice().reverse().join(', ')}, veja o acumulado histórico por categoria e a evolução anual.
            </p>
          </div>

          <div style={{ marginTop: '24px', paddingTop: '14px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <small style={{ color: 'var(--muted)', display: 'block', fontSize: '0.72rem' }}>ACUMULADO TOTAL</small>
              <strong style={{ color: '#34d399', fontSize: '1.05rem' }}>{brl(totalHistorico)}</strong>
            </div>
            <span style={{ color: '#34d399', fontWeight: 600, fontSize: '0.9rem' }}>Acessar →</span>
          </div>
        </Link>

        {/* Derivação 2: Aplicação Atual (Análise por Ano) */}
        <Link
          to="/dashboard"
          style={{
            textDecoration: 'none', color: 'inherit', background: 'var(--card)',
            border: '1px solid var(--border)', borderRadius: '12px', padding: '26px',
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            transition: '0.2s'
          }}
        >
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase' }}>
              Visão Micro • Detalhada
            </span>
            <h2 style={{ margin: '8px 0 10px 0', fontSize: '1.3rem', color: '#f8fafc' }}>
              Painel Detalhado por Ano
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', lineHeight: 1.5, margin: 0 }}>
              Explore os dados mês a mês, trimestres, quadrimestres, semestres e tendências detalhadas de cada ano específico.
            </p>
          </div>

          <div style={{ marginTop: '24px', paddingTop: '14px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <small style={{ color: 'var(--muted)', display: 'block', fontSize: '0.72rem' }}>ANO MAIS RECENTE</small>
              <strong style={{ color: 'var(--primary)', fontSize: '1.05rem' }}>{ultimoAno}</strong>
            </div>
            <span style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>Entrar →</span>
          </div>
        </Link>

      </div>

      <button className="btn-importar" onClick={onAbrirImportacao}>
        + Importar Nova Planilha (.xlsx)
      </button>
    </div>
  );
}
