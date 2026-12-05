// src/modules/ModuloDetalhado.jsx
import { useState } from 'react';
import { Routes, Route, NavLink, Link, Navigate } from 'react-router-dom';
import { Trash2, Upload } from 'lucide-react';
import VisaoGeral from '../pages/VisaoGeral';
import VisaoMensal from '../pages/VisaoMensal';
import VisaoPeriodo from '../pages/VisaoPeriodo';

const MESES = [
  { num: 1, nome: 'Janeiro' }, { num: 2, nome: 'Fevereiro' }, { num: 3, nome: 'Março' },
  { num: 4, nome: 'Abril' }, { num: 5, nome: 'Maio' }, { num: 6, nome: 'Junho' },
  { num: 7, nome: 'Julho' }, { num: 8, nome: 'Agosto' }, { num: 9, nome: 'Setembro' },
  { num: 10, nome: 'Outubro' }, { num: 11, nome: 'Novembro' }, { num: 12, nome: 'Dezembro' }
];

export default function ModuloDetalhado({
  dados,
  anosDisponiveis,
  onAbrirImportacao,
  onRemoverAno
}) {
  const [anoSelecionado, setAnoSelecionado] = useState(null);

  // Calcula o ano ativo na renderização (sem useEffect)
  const anoAtivo = anosDisponiveis.includes(anoSelecionado)
    ? anoSelecionado
    : (anosDisponiveis[0] ?? null);

  const dadosFiltrados = dados.filter(d => d.ano === anoAtivo);

  return (
    <>
      <header>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Link to="/" className="aba" style={{ border: '1px solid var(--border)' }}>
            ← Início
          </Link>
          <h1 style={{ marginLeft: '4px' }}>Controle Financeiro</h1>
          {anosDisponiveis.length > 0 && (
            <>
              <select value={anoAtivo || ''} onChange={(e) => setAnoSelecionado(Number(e.target.value))}>
                {anosDisponiveis.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
              <button
                className="btn-excluir"
                onClick={() => onRemoverAno(anoAtivo)}
                title={`Excluir dados de ${anoAtivo}`}
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>

        <nav className="abas">
          <NavLink to="/dashboard" end className={({ isActive }) => isActive ? 'aba ativa' : 'aba'}>
            Visão Geral
          </NavLink>
          <NavLink to="/dashboard/mensal" className={({ isActive }) => isActive ? 'aba ativa' : 'aba'}>
            Mensal
          </NavLink>
          <NavLink to="/dashboard/trimestral" className={({ isActive }) => isActive ? 'aba ativa' : 'aba'}>
            Trimestral
          </NavLink>
          <NavLink to="/dashboard/quadrimestral" className={({ isActive }) => isActive ? 'aba ativa' : 'aba'}>
            Quadrimestral
          </NavLink>
          <NavLink to="/dashboard/semestral" className={({ isActive }) => isActive ? 'aba ativa' : 'aba'}>
            Semestral
          </NavLink>
        </nav>

        <button className="btn-importar" onClick={onAbrirImportacao}>
          <Upload size={14} /> Importar .xlsx
        </button>
      </header>

      <Routes>
        <Route index element={<VisaoGeral dados={dadosFiltrados} meses={MESES} ano={anoAtivo} />} />
        <Route path="mensal" element={<VisaoMensal dados={dadosFiltrados} meses={MESES} ano={anoAtivo} />} />
        <Route path="trimestral" element={<VisaoPeriodo dados={dadosFiltrados} tipo="trimestral" ano={anoAtivo} />} />
        <Route path="quadrimestral" element={<VisaoPeriodo dados={dadosFiltrados} tipo="quadrimestral" ano={anoAtivo} />} />
        <Route path="semestral" element={<VisaoPeriodo dados={dadosFiltrados} tipo="semestral" ano={anoAtivo} />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}
