// src/components/GraficosProjecoes.jsx
import {
  ResponsiveContainer, ComposedChart, Line, Area, BarChart, Bar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';
import { brl } from '../utils/calculosProjecoes';

export function GraficoTrajetoria({ serieTrajetoria }) {
  return (
    <div className="painel" style={{ flex: 1.15, minHeight: 0, padding: '8px 14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0 }}>Trajetória Histórica vs. Cenário Projetado</h3>
        <span className="subtitulo">Faixa sombreada = margem ±5%</span>
      </div>
      <div style={{ flex: 1, minHeight: '140px', width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={serieTrajetoria} margin={{ top: 10, right: 15, left: 5, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
            <XAxis dataKey="ano" stroke="#94a3b8" fontSize={11} />
            <YAxis stroke="#94a3b8" fontSize={10} width={50} />
            <Tooltip
              formatter={(v, name) => [
                brl(v),
                name === 'real' ? 'Histórico Real' : name === 'projetado' ? 'Projeção Base' : 'Cenário +5%'
              ]}
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '6px', fontSize: '11px' }}
            />
            <Area type="monotone" dataKey="otimista" stroke="none" fill="#34d399" fillOpacity={0.12} />
            <Line type="monotone" dataKey="real" stroke="#38bdf8" strokeWidth={3} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="projetado" stroke="#34d399" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function GraficoMensalFuturo({ dadosMensais, proximoAno }) {
  return (
    <div className="painel" style={{ minHeight: 0, padding: '8px 14px' }}>
      <h3 style={{ margin: 0 }}>Estimativa Mensal ({proximoAno})</h3>
      <div style={{ flex: 1, minHeight: '125px', width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dadosMensais} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
            <XAxis dataKey="mes" stroke="#94a3b8" fontSize={10} />
            <YAxis stroke="#94a3b8" fontSize={10} width={45} />
            <Tooltip
              formatter={(v) => [brl(v), `Estimado (${proximoAno})`]}
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '6px', fontSize: '11px' }}
            />
            <Bar dataKey="valor" fill="#38bdf8" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function GraficoMixFuturo({ composicaoOrdenada, anoAlvo }) {
  return (
    <div className="painel" style={{ minHeight: 0, padding: '8px 14px' }}>
      <h3 style={{ margin: 0 }}>Mix Projetado ({anoAlvo})</h3>
      <div style={{ display: 'flex', alignItems: 'center', flex: 1, minHeight: '125px' }}>
        <div style={{ width: '50%', height: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={composicaoOrdenada}
                dataKey="valor"
                nameKey="categoria"
                innerRadius="48%"
                outerRadius="85%"
                paddingAngle={3}
              >
                {composicaoOrdenada.map((entry, idx) => (
                  <Cell key={idx} fill={entry.cor} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v, name, props) => [`${brl(v)} (${props.payload.pct}%)`, name]}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '6px', fontSize: '11px' }}
                itemStyle={{ color: '#f1f5f9' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {composicaoOrdenada.map(item => (
            <div key={item.categoria} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: item.cor, flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.categoria} <strong>({item.pct}%)</strong>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
