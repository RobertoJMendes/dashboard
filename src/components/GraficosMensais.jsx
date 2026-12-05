// src/GraficosMensais.jsx
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, ReferenceLine
} from 'recharts';
import { brl } from '../utils/calculosMensais';

export function GraficoTendencia({
  historicoCategoria, categoriaAtiva, mediaCategoriaAtiva, onSelecionarMes
}) {
  return (
    <div className="painel" style={{ flex: 1, minHeight: 0, padding: '8px 14px', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
        <h3 style={{ margin: 0 }}>Tendência: <span style={{ color: 'var(--primary)' }}>{categoriaAtiva}</span></h3>
        <span className="subtitulo">Média: {brl(mediaCategoriaAtiva)}</span>
      </div>
      <div style={{ flex: 1, minHeight: '150px', width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={historicoCategoria}
            margin={{ left: 0, right: 12, top: 8, bottom: 0 }}
            onClick={(e) => e?.activePayload && onSelecionarMes(e.activePayload[0].payload.mesNum)}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
            <XAxis dataKey="nome" stroke="#94a3b8" fontSize={11} />
            <YAxis stroke="#94a3b8" fontSize={10} width={45} />
            <Tooltip
              formatter={(v) => [brl(v), categoriaAtiva]}
              labelFormatter={(_, p) => p[0]?.payload?.nomeCompleto}
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '6px', fontSize: '11px' }}
            />
            <ReferenceLine y={mediaCategoriaAtiva} stroke="#fbbf24" strokeDasharray="4 4" />
            <Area type="monotone" dataKey="valor" stroke="#38bdf8" strokeWidth={2.5} fill="#38bdf8" fillOpacity={0.2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function GraficoComposicao({
  registrosMes, mesNome, categoriaAtiva, onFocarCategoria
}) {
  return (
    <div className="painel" style={{ justifyContent: 'space-between', padding: '12px 16px', minHeight: 0 }}>
      <div>
        <h3 style={{ margin: 0 }}>Composição — {mesNome}</h3>
        <span className="subtitulo">Distribuição proporcional no mês</span>
      </div>

      <div style={{ flex: 1, minHeight: '280px', width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={registrosMes}
              dataKey="valor"
              nameKey="categoria"
              innerRadius="52%"
              outerRadius="88%"
              paddingAngle={3}
              onClick={(e) => onFocarCategoria(e.categoria)}
              style={{ cursor: 'pointer' }}
            >
              {registrosMes.map((entry, idx) => (
                <Cell
                  key={idx}
                  fill={entry.cor}
                  stroke={entry.categoria === categoriaAtiva ? '#ffffff' : 'transparent'}
                  strokeWidth={entry.categoria === categoriaAtiva ? 2 : 0}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(v, name, props) => [`${brl(v)} (${props.payload.pct}%)`, name]}
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '6px', fontSize: '12px' }}
              itemStyle={{ color: '#f1f5f9' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 14px', justifyContent: 'center' }}>
        {registrosMes.map(item => (
          <div
            key={item.categoria}
            onClick={() => onFocarCategoria(item.categoria)}
            style={{
              display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem',
              cursor: 'pointer', opacity: item.categoria === categoriaAtiva ? 1 : 0.75
            }}
          >
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.cor }} />
            <span>{item.categoria} ({item.pct}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
}
