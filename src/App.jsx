// src/App.jsx
import { useState, useEffect, useRef } from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import './App.css';
import VisaoGeral from './VisaoGeral';
import VisaoMensal from './VisaoMensal';
import VisaoPeriodo from './VisaoPeriodo';

const MESES = [
  { num: 1, nome: 'Janeiro' }, { num: 2, nome: 'Fevereiro' }, { num: 3, nome: 'Março' },
  { num: 4, nome: 'Abril' }, { num: 5, nome: 'Maio' }, { num: 6, nome: 'Junho' },
  { num: 7, nome: 'Julho' }, { num: 8, nome: 'Agosto' }, { num: 9, nome: 'Setembro' },
  { num: 10, nome: 'Outubro' }, { num: 11, nome: 'Novembro' }, { num: 12, nome: 'Dezembro' }
];

export default function App() {
  const [dados, setDados] = useState([]);
  const [anoAtivo, setAnoAtivo] = useState(null);
  const inputArquivoRef = useRef(null);

  useEffect(() => {
    fetch('http://localhost:3001/api/dados')
      .then(res => res.json())
      .then(lista => {
        setDados(lista);
        if (lista.length > 0) {
          const anos = [...new Set(lista.map(d => d.ano))];
          setAnoAtivo(Math.max(...anos));
        }
      });
  }, []);

  const handleImportar = async (e) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;

    const formData = new FormData();
    formData.append('arquivo', arquivo);

    const res = await fetch('http://localhost:3001/api/importar', {
      method: 'POST',
      body: formData
    });
    const json = await res.json();

    if (res.ok) {
      setDados(json.dados);
      setAnoAtivo(json.anoAtivo);
    } else {
      alert(json.erro || 'Erro ao importar planilha');
    }
    e.target.value = '';
  };

  const anosDisponiveis = [...new Set(dados.map(d => d.ano))].sort((a, b) => b - a);
  const dadosFiltrados = dados.filter(d => d.ano === anoAtivo);

  return (
    <div className="container">
      <header>
        <div>
          <h1>Controle Financeiro</h1>
          {anosDisponiveis.length > 0 && (
            <select value={anoAtivo || ''} onChange={(e) => setAnoAtivo(Number(e.target.value))}>
              {anosDisponiveis.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          )}
        </div>

        {/* Menu de navegação por páginas */}
        <nav className="abas">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'aba ativa' : 'aba'}>
            Visão Geral
          </NavLink>
          <NavLink to="/mensal" className={({ isActive }) => isActive ? 'aba ativa' : 'aba'}>
            Mensal
          </NavLink>
          <NavLink to="/trimestral" className={({ isActive }) => isActive ? 'aba ativa' : 'aba'}>
            Trimestral
          </NavLink>
          <NavLink to="/quadrimestral" className={({ isActive }) => isActive ? 'aba ativa' : 'aba'}>
            Quadrimestral
          </NavLink>
          <NavLink to="/semestral" className={({ isActive }) => isActive ? 'aba ativa' : 'aba'}>
            Semestral
          </NavLink>
        </nav>

        <div>
          <input
            type="file"
            accept=".xlsx"
            ref={inputArquivoRef}
            onChange={handleImportar}
            style={{ display: 'none' }}
          />
          <button className="btn-importar" onClick={() => inputArquivoRef.current?.click()}>
            Importar .xlsx
          </button>
        </div>
      </header>

      {/* Conteúdo dinâmico de cada página */}
      <Routes>
        <Route path="/" element={<VisaoGeral dados={dadosFiltrados} meses={MESES} ano={anoAtivo} />} />
        <Route path="/mensal" element={<VisaoMensal dados={dadosFiltrados} meses={MESES} />} />
        <Route path="/trimestral" element={<VisaoPeriodo dados={dadosFiltrados} tipo="trimestral" ano={anoAtivo} />} />
        <Route path="/quadrimestral" element={<VisaoPeriodo dados={dadosFiltrados} tipo="quadrimestral" ano={anoAtivo} />} />
        <Route path="/semestral" element={<VisaoPeriodo dados={dadosFiltrados} tipo="semestral" ano={anoAtivo} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
