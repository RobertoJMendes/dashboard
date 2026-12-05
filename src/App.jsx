// src/App.jsx
import { useState, useEffect, useRef } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import PaginaInicial from './pages/PaginaInicial';
import ModuloHistorico from './modules/ModuloHistorico';
import ModuloDetalhado from './modules/ModuloDetalhado';

export default function App() {
  const [dados, setDados] = useState([]);
  const inputArquivoRef = useRef(null);

  useEffect(() => {
    fetch('http://localhost:3001/api/dados')
      .then(res => res.json())
      .then(lista => setDados(lista));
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
    } else {
      alert(json.erro || 'Erro ao importar planilha');
    }
    e.target.value = '';
  };

  const handleRemoverAno = async (anoRemover) => {
    if (!anoRemover) return;
    if (!window.confirm(`Deseja realmente excluir todos os dados do ano ${anoRemover}?`)) return;

    const res = await fetch(`http://localhost:3001/api/dados/${anoRemover}`, {
      method: 'DELETE'
    });
    const json = await res.json();

    if (res.ok) {
      setDados(json.dados);
    } else {
      alert(json.erro || 'Erro ao remover o ano');
    }
  };

  const abrirImportacao = () => inputArquivoRef.current?.click();
  const anosDisponiveis = [...new Set(dados.map(d => d.ano))].sort((a, b) => b - a);

  return (
    <div className="container">
      <input
        type="file"
        accept=".xlsx"
        ref={inputArquivoRef}
        onChange={handleImportar}
        style={{ display: 'none' }}
      />

      <Routes>
        <Route
          path="/"
          element={
            <PaginaInicial
              dados={dados}
              anosDisponiveis={anosDisponiveis}
              onAbrirImportacao={abrirImportacao}
            />
          }
        />

        <Route
          path="/avaliacao/*"
          element={
            <ModuloHistorico
              dados={dados}
              anosDisponiveis={anosDisponiveis}
              onAbrirImportacao={abrirImportacao}
              onRemoverAno={handleRemoverAno}
            />
          }
        />

        <Route
          path="/dashboard/*"
          element={
            <ModuloDetalhado
              dados={dados}
              anosDisponiveis={anosDisponiveis}
              onAbrirImportacao={abrirImportacao}
              onRemoverAno={handleRemoverAno}
            />
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
