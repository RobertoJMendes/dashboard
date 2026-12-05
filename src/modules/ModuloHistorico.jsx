// src/modules/ModuloHistorico.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import AvaliacaoAnos from '../pages/AvaliacaoAnos';
import ProjecoesAnos from '../pages/ProjecoesAnos';

export default function ModuloHistorico({
  dados,
  anosDisponiveis,
  onAbrirImportacao,
  onRemoverAno
}) {
  return (
    <Routes>
      <Route
        index
        element={
          <AvaliacaoAnos
            dados={dados}
            anosDisponiveis={anosDisponiveis}
            onAbrirImportacao={onAbrirImportacao}
            onRemoverAno={onRemoverAno}
          />
        }
      />
      <Route
        path="projecoes"
        element={
          <ProjecoesAnos
            dados={dados}
            anosDisponiveis={anosDisponiveis}
          />
        }
      />
      <Route path="*" element={<Navigate to="/avaliacao" replace />} />
    </Routes>
  );
}
