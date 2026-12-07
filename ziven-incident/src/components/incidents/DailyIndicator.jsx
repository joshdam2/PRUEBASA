import { countByDay } from '../../utils/dates';

/** Incidencias reportadas por día (últimos 7 días). */
export default function DailyIndicator({ incidents }) {
  const days = countByDay(incidents, 7);
  const today = days[days.length - 1].count;
  const max = Math.max(...days.map((d) => d.count), 1);

  return (
    <section className="daily" aria-label="Incidencias reportadas por día">
      <p className="eyebrow">Reportadas hoy</p>
      <div className="daily__head">
        <span className="daily__number">{today}</span>
        <span className="muted">{today === 1 ? 'incidencia' : 'incidencias'}</span>
      </div>

      <div className="daily__bars">
        {days.map((d) => (
          <div key={d.key} className={`daily__col ${d.isToday ? 'is-today' : ''}`} title={`${d.key}: ${d.count}`}>
            <div className="daily__bar" style={{ height: `${(d.count / max) * 100}%` }} />
            <span>{d.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
