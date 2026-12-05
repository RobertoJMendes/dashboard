// src/App.jsx
import { useState, useEffect, useRef } from 'react';
import './App.css';
import VisaoGeral from './VisaoGeral';
import VisaoMensal from './VisaoMensal';
import VisaoPeriodo from './VisaoPeriodo';

const MESES = [
  { num: 1, nome: 'JANEIRO' }, { num: 2, nome: 'FEVEREIRO' }, { num: 3, nome: 'MARÇO' },
  { num: 4, nome: 'ABRIL' }, { num: 5, nome: 'MAIO' }, { num: 6, nome: 'JUNHO' },
  { num: 7, nome: 'JULHO' }, { num: 8, nome: 'AGOSTO' }, { num: 9, nome: 'SETEMBRO' },
  { num: 10, nome: 'OUTUBRO' }, { num: 11, nome: 'NOVEMBRO' }, { num: 12, nome: 'DEZEMBRO' }
];

const ABAS = [
  { id: 'geral', label: 'Visão Geral' },
  { id: 'mensal', label: 'Mês a Mês' },
  { id: 'trimestral', label: 'Trimestral' },
  { id: 'quadrimestral', label: 'Quadrimestral' },
  { id: 'semestral', label: 'Semestral' }
];

export default function App() {
  const [dados, setDados] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [anoSelecionado, setAnoSelecionado] = useState(new Date().getFullYear());
  const [abaAtiva, setAbaAtiva] = useState('geral');
  const inputFileRef = useRef(null);

  useEffect(() => {
    fetch('http://localhost:3001/api/dados')
      .then(res => res.json())
      .then(json => {
        setDados(json);
        if (json.length > 0) {
          setAnoSelecionado(Math.max(...json.map(d => d.ano)));
        }
      })
      .catch(err => console.error('Erro ao buscar dados:', err))
      .finally(() => setCarregando(false));
  }, []);

  async function handleImportar(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('arquivo', file);

    try {
      const res = await fetch('http://localhost:3001/api/importar', {
        method: 'POST',
        body: formData
      });
      const resultado = await res.json();

      if (!res.ok) {
        alert(resultado.erro || 'Erro ao processar planilha.');
        return;
      }

      if (resultado.dados) {
        setDados(resultado.dados);
        setAnoSelecionado(resultado.anoAtivo);
      }
    } catch (err) {
      alert('Erro ao salvar arquivo: ' + err.message);
    } finally {
      e.target.value = '';
    }
  }

  if (carregando) {
    return <div className="container"><p>Carregando dados...</p></div>;
  }

  const anosDisponiveis = [...new Set(dados.map(d => d.ano))].sort();
  const dadosDoAno = dados.filter(d => d.ano === anoSelecionado);

  return (
    <div className="container">
      <header>
        <div>
          <h1>Relatório Financeiro {dados.length > 0 ? `(${anoSelecionado})` : ''}</h1>
          <span className="subtitulo">Painel consolidado de despesas por categoria</span>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {anosDisponiveis.length > 1 && (
            <select value={anoSelecionado} onChange={e => setAnoSelecionado(Number(e.target.value))}>
              {anosDisponiveis.map(ano => <option key={ano} value={ano}>{ano}</option>)}
            </select>
          )}

          <input
            type="file"
            accept=".xlsx,.xls,.ods"
            ref={inputFileRef}
            onChange={handleImportar}
            style={{ display: 'none' }}
          />
          <button className="btn-importar" onClick={() => inputFileRef.current.click()}>
            + Importar .xlsx
          </button>

          {dados.length > 0 && (
            <nav className="abas">
              {ABAS.map(aba => (
                <button
                  key={aba.id}
                  className={`aba ${abaAtiva === aba.id ? 'ativa' : ''}`}
                  onClick={() => setAbaAtiva(aba.id)}
                >
                  {aba.label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      {dados.length === 0 ? (
        <div className="painel" style={{ flex: 1, alignItems: 'center', textAlign: 'center' }}>
          <h3>Nenhuma planilha importada ainda</h3>
          <p className="subtitulo" style={{ marginBottom: '16px' }}>
            Clique no botão <strong>+ Importar .xlsx</strong> acima para carregar sua planilha e salvá-la automaticamente.
          </p>
          <button className="btn-importar" onClick={() => inputFileRef.current.click()}>
            Selecionar arquivo .xlsx
          </button>
        </div>
      ) : (
        <>
          {abaAtiva === 'geral' && <VisaoGeral dados={dadosDoAno} meses={MESES} ano={anoSelecionado} />}
          {abaAtiva === 'mensal' && <VisaoMensal dados={dadosDoAno} meses={MESES} />}
          {['trimestral', 'quadrimestral', 'semestral'].includes(abaAtiva) && (
            <VisaoPeriodo dados={dadosDoAno} tipo={abaAtiva} ano={anoSelecionado} />
          )}
        </>
      )}
    </div>
  );
}
