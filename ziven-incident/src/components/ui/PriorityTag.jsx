const LEVEL = { Baja: 1, Media: 2, Alta: 3 };

/** Prioridad con barras de intensidad (1, 2 o 3) además del texto. */
export default function PriorityTag({ level }) {
  const n = LEVEL[level] ?? 1;
  return (
    <span className="priority">
      <span className="priority__bars" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <i key={i} className={i <= n ? 'on' : ''} />
        ))}
      </span>
      {level}
    </span>
  );
}
