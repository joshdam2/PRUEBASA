const pad = (n) => String(n).padStart(2, '0');

/** Clave local AAAA-MM-DD (evita desfases por zona horaria). */
export const dayKey = (value) => {
  const d = new Date(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('es-BO', { day: 'numeric', month: 'short', year: 'numeric' });

export const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(12, 0, 0, 0);
  return d.toISOString();
};

/** Conteo de incidencias por día para los últimos `n` días (el último es hoy). */
export const countByDay = (incidents, n = 7) => {
  const counts = incidents.reduce((acc, i) => {
    const k = dayKey(i.fecha);
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});

  return Array.from({ length: n }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - idx));
    return {
      key: dayKey(d),
      label: d.toLocaleDateString('es-BO', { weekday: 'narrow' }),
      count: counts[dayKey(d)] || 0,
      isToday: idx === n - 1,
    };
  });
};
