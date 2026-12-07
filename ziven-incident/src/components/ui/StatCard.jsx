import { StatusDot } from './StatusBadge';

/** Tarjeta de estadística. Si recibe `status`, muestra el punto del estado. */
export default function StatCard({ label, value, status, highlight = false }) {
  return (
    <div className={`stat ${highlight ? 'stat--total' : ''}`}>
      <div className="stat__value">{value}</div>
      <div className="stat__label">
        {status && <StatusDot status={status} />}
        {label}
      </div>
    </div>
  );
}
