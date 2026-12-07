import { useState } from 'react';
import Field from '../ui/Field';
import Button from '../ui/Button';
import { CATEGORIES, PRIORITIES } from '../../data/mock';

const EMPTY = {
  titulo: '',
  descripcion: '',
  ubicacion: '',
  categoria: CATEGORIES[0],
  prioridad: 'Media',
};

/**
 * Formulario del reportante.
 * El estado NO es un campo: toda incidencia nueva nace como "Reportada".
 */
export default function IncidentForm({ onSubmit, onCancel }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const set = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!values.titulo.trim()) next.titulo = 'Escribe un título breve.';
    if (!values.descripcion.trim()) next.descripcion = 'Describe qué ocurre.';
    if (!values.ubicacion.trim()) next.ubicacion = 'Indica dónde está el problema.';
    setErrors(next);
    if (Object.keys(next).length === 0) onSubmit(values);
  };

  return (
    <form className="login__form" style={{ padding: 0, border: 0, background: 'none', boxShadow: 'none' }} onSubmit={handleSubmit} noValidate>
      <Field label="Título" value={values.titulo} onChange={set('titulo')} error={errors.titulo} placeholder="Ej. Proyector sin señal" />
      <Field as="textarea" label="Descripción" value={values.descripcion} onChange={set('descripcion')} error={errors.descripcion} placeholder="Cuéntanos qué pasa y desde cuándo" />
      <Field label="Ubicación" value={values.ubicacion} onChange={set('ubicacion')} error={errors.ubicacion} placeholder="Ej. Bloque B · Aula 204" />
      <Field as="select" label="Categoría" value={values.categoria} onChange={set('categoria')}>
        {CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </Field>

      <fieldset style={{ border: 0, padding: 0 }}>
        <legend className="field__label" style={{ marginBottom: '0.4rem' }}>
          Prioridad
        </legend>
        <div className="segmented">
          {PRIORITIES.map((p) => (
            <label key={p}>
              <input type="radio" name="prioridad" value={p} checked={values.prioridad === p} onChange={set('prioridad')} />
              <span>{p}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="muted" style={{ fontSize: '0.8rem' }}>
        Tu incidencia se registrará como <strong>Reportada</strong>. El estado lo gestiona el administrador.
      </p>

      <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">Enviar incidencia</Button>
      </div>
    </form>
  );
}
