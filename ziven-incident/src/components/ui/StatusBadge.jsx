/** Indicador visual de estado: punto (forma distinta por estado) + texto. */
export function StatusDot({ status }) {
  return <span className="status-dot" data-status={status} aria-hidden="true" />;
}

export default function StatusBadge({ status }) {
  return (
    <span className="badge">
      <StatusDot status={status} />
      {status}
    </span>
  );
}
