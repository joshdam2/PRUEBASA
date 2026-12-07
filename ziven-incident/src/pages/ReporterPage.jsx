import { useState } from 'react';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import DailyIndicator from '../components/incidents/DailyIndicator';
import IncidentCard from '../components/incidents/IncidentCard';
import IncidentForm from '../components/incidents/IncidentForm';
import { TECHNICIANS } from '../data/mock';

export default function ReporterPage({ user, incidents, onCreate }) {
  const [open, setOpen] = useState(false);
  const mine = incidents.filter((i) => i.reportante === user.email);

  const handleCreate = (data) => {
    onCreate(data);
    setOpen(false);
  };

  return (
    <main className="container layout">
      <section className="layout__aside">
        <div>
          <p className="eyebrow">Hola, {user.name}</p>
          <h1 className="welcome__title" style={{ marginTop: '0.8rem' }}>
            ¿Encontraste algún problema? <em>Repórtalo aquí</em>
          </h1>
        </div>
        <DailyIndicator incidents={mine} />
        <div>
          <Button onClick={() => setOpen(true)}>Reportar incidencia</Button>
        </div>
      </section>

      <section className="layout__main" aria-labelledby="mis-incidencias">
        <div className="section-head">
          <h2 id="mis-incidencias" style={{ fontSize: '1.8rem' }}>
            Mis incidencias
          </h2>
          <span className="muted">{mine.length} en total</span>
        </div>

        {mine.length === 0 ? (
          <div className="empty">Aún no has reportado incidencias. Cuando lo hagas, aparecerán aquí.</div>
        ) : (
          mine.map((incident) => (
            <IncidentCard
              key={incident.id}
              incident={incident}
              technician={TECHNICIANS.find((t) => t.id === incident.tecnicoId)}
            />
          ))
        )}
      </section>

      {open && (
        <Modal title="Reportar incidencia" subtitle="Nueva" onClose={() => setOpen(false)}>
          <IncidentForm onSubmit={handleCreate} onCancel={() => setOpen(false)} />
        </Modal>
      )}
    </main>
  );
}
