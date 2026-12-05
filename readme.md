// server/server.js
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { processarArquivoXlsx } from '../src/utils/importarPlanilha.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());

const PASTA_XLSX = path.join(__dirname, '..', 'arquivos_xlsx');
const ARQUIVO_JSON = path.join(__dirname, '..', 'arquivos_xlsx', 'dados_limpos.json');

if (!fs.existsSync(PASTA_XLSX)) {
  fs.mkdirSync(PASTA_XLSX, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, PASTA_XLSX),
  filename: (_, file, cb) => cb(null, file.originalname)
});
const upload = multer({ storage });

// Rota que responde ao useEffect do App.jsx
app.get('/api/dados', (req, res) => {
  if (!fs.existsSync(ARQUIVO_JSON)) return res.json([]);
  res.json(JSON.parse(fs.readFileSync(ARQUIVO_JSON, 'utf-8')));
});

// Rota que responde ao handleImportar do App.jsx e salva o .xlsx na pasta arquivos_xlsx
app.post('/api/importar', upload.single('arquivo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ erro: 'Nenhum arquivo enviado.' });
    }

    const buffer = fs.readFileSync(req.file.path);
    const novosDados = await processarArquivoXlsx(buffer);

    if (novosDados.length === 0) {
      return res.status(400).json({ erro: 'Nenhum dado válido encontrado na planilha.' });
    }

    const anosImportados = [...new Set(novosDados.map(d => d.ano))];
    const anteriores = fs.existsSync(ARQUIVO_JSON)
      ? JSON.parse(fs.readFileSync(ARQUIVO_JSON, 'utf-8'))
      : [];

    const consolidado = [
      ...anteriores.filter(item => !anosImportados.includes(item.ano)),
      ...novosDados
    ];

    fs.writeFileSync(ARQUIVO_JSON, JSON.stringify(consolidado, null, 2), 'utf-8');
    console.log(`Planilha salva em: ft/arquivos_xlsx/${req.file.originalname}`);

    res.json({ dados: consolidado, anoAtivo: Math.max(...anosImportados) });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.listen(3001, () => {
  console.log('Servidor ativo em http://localhost:3001');
});
//src/utils/importarPlanilha.js
import * as XLSX from 'xlsx';

const MAPA_MESES = {
  'JANEIRO': 1, 'FEVEREIRO': 2, 'MARÇO': 3,
  'ABRIL': 4, 'MAIO': 5, 'JUNHO': 6,
  'JULHO': 7, 'AGOSTO': 8, 'SETEMBRO': 9,
  'OUTUBRO': 10, 'NOVEMBRO': 11, 'DEZEMBRO': 12
};

const RENOMEAR_CATEGORIAS = {
  'ICARO & EMILIA': 'FAMILY'
};

export async function processarArquivoXlsx(entrada) {
  const bytes = typeof entrada.arrayBuffer === 'function'
    ? await entrada.arrayBuffer()
    : entrada;

  const workbook = XLSX.read(bytes, { type: 'array' });
  const lancamentos = [];

  for (const nomeAba of workbook.SheetNames) {
    const planilha = workbook.Sheets[nomeAba];
    const linhas = XLSX.utils.sheet_to_json(planilha, { header: 1, raw: true, defval: null })
      .filter(l => l.some(c => c !== null && c !== ''));

    let mesesAtuais = [];
    let anoAtual = parseInt(nomeAba) || new Date().getFullYear();

    for (const linha of linhas) {
      let categoria = String(linha[0] || '').trim().toUpperCase();

      if (/^\d{4}\/\d$/.test(categoria)) {
        anoAtual = parseInt(categoria.split('/')[0]);
        mesesAtuais = [
          String(linha[1] || '').trim().toUpperCase(),
          String(linha[2] || '').trim().toUpperCase(),
          String(linha[3] || '').trim().toUpperCase()
        ];
        continue;
      }

      if (String(linha[1] || '').trim().toUpperCase() === 'REAL') {
        break;
      }

      if (!categoria || categoria === 'TOTAL' || mesesAtuais.length === 0) {
        continue;
      }

      categoria = RENOMEAR_CATEGORIAS[categoria] || categoria;

      mesesAtuais.forEach((mesNome, index) => {
        const valorBruto = Number(linha[index + 1]) || 0;
        const valorArredondado = Math.round(valorBruto * 100) / 100;

        lancamentos.push({
          ano: anoAtual,
          mes: MAPA_MESES[mesNome] || (index + 1),
          mes_nome: mesNome,
          categoria,
          valor: valorArredondado
        });
      });
    }
  }

  return lancamentos;
}
/* App.css */
:root {
  --bg: #0f172a;
  --card: #1e293b;
  --card-hover: #273549;
  --primary: #38bdf8;
  --border: #334155;
  --text: #f1f5f9;
  --muted: #94a3b8;
  --total-bg: #162032;
}

* { box-sizing: border-box; font-family: 'Segoe UI', system-ui, sans-serif; }
html, body { margin: 0; padding: 0; height: 100%; background: var(--bg); color: var(--text); overflow: hidden; }
.container { max-width: 1520px; height: 100vh; margin: 0 auto; padding: 10px 18px; display: flex; flex-direction: column; justify-content: space-between; }

header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
h1 { margin: 0; font-size: 1.15rem; color: #f8fafc; display: inline-block; margin-right: 10px; }
.subtitulo { color: var(--muted); font-size: 0.78rem; }

.abas { display: flex; gap: 4px; background: var(--card); padding: 3px; border-radius: 6px; border: 1px solid var(--border); }
.aba { padding: 5px 14px; border: none; border-radius: 4px; background: transparent; color: var(--muted); font-weight: 600; font-size: 0.8rem; cursor: pointer; transition: 0.2s; }
.aba.ativa { background: #334155; color: var(--primary); }

.btn-importar {
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid var(--primary);
  background: rgba(56, 189, 248, 0.12);
  color: var(--primary);
  font-weight: 600;
  font-size: 0.8rem;
  cursor: pointer;
  transition: 0.2s;
}
.btn-importar:hover { background: var(--primary); color: #0f172a; }

.barra-mes { display: flex; align-items: center; gap: 10px; background: var(--card); padding: 7px 14px; border-radius: 8px; border: 1px solid var(--border); margin-bottom: 8px; font-size: 0.85rem; }
select { padding: 4px 10px; border-radius: 5px; border: 1px solid var(--border); font-size: 0.85rem; background: var(--bg); color: var(--text); font-weight: 600; cursor: pointer; }

.cards { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 8px; }
.cards-4 { grid-template-columns: repeat(4, 1fr); }
.card { background: var(--card); padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border); }
.card span { font-size: 0.68rem; color: var(--muted); text-transform: uppercase; font-weight: 600; }
.card strong { display: block; font-size: 1.05rem; margin-top: 2px; color: var(--primary); }

.tabela-wrapper { background: var(--card); border-radius: 8px; border: 1px solid var(--border); margin-bottom: 8px; overflow: hidden; }
table { width: 100%; border-collapse: collapse; font-size: 0.76rem; table-layout: fixed; }
th, td { border-bottom: 1px solid var(--border); border-right: 1px solid var(--border); padding: 5px 5px; text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
th:last-child, td:last-child { border-right: none; }
th { background: #162032; color: var(--muted); font-weight: 600; text-align: center; font-size: 0.7rem; padding: 5px 4px; }

td:first-child, th:first-child { text-align: left; font-weight: 600; padding-left: 10px; width: 125px; color: #e2e8f0; }
tbody tr:hover td { background: var(--card-hover); }
tr.linha-total td { background: var(--total-bg); font-weight: 700; border-top: 2px solid #475569; border-bottom: none; color: #f8fafc; }
td.col-total { background: var(--total-bg); font-weight: 700; color: var(--primary); }

.grid-inferior { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; flex: 1; min-height: 0; align-items: stretch; }
.painel { background: var(--card); padding: 10px 14px; border-radius: 8px; border: 1px solid var(--border); display: flex; flex-direction: column; justify-content: center; }
.painel h3 { margin: 0 0 6px 0; font-size: 0.85rem; color: #e2e8f0; }

.recharts-wrapper,
.recharts-wrapper *,
.recharts-surface:focus {
  outline: none !important;
  user-select: none;
}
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
