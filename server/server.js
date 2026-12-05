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

// Rota para excluir um ano específico do dados_limpos.json
app.delete('/api/dados/:ano', (req, res) => {
  try {
    const anoRemover = Number(req.params.ano);
    if (!fs.existsSync(ARQUIVO_JSON)) {
      return res.json({ dados: [], anoAtivo: null });
    }

    const atuais = JSON.parse(fs.readFileSync(ARQUIVO_JSON, 'utf-8'));
    const restantes = atuais.filter(item => item.ano !== anoRemover);

    fs.writeFileSync(ARQUIVO_JSON, JSON.stringify(restantes, null, 2), 'utf-8');
    console.log(`Ano ${anoRemover} removido com sucesso.`);

    const anosRestantes = [...new Set(restantes.map(d => d.ano))];
    const novoAnoAtivo = anosRestantes.length > 0 ? Math.max(...anosRestantes) : null;

    res.json({ dados: restantes, anoAtivo: novoAnoAtivo });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});


app.listen(3001, () => {
  console.log('Servidor ativo em http://localhost:3001');
});
