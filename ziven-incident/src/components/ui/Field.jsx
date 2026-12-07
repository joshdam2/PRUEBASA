import { useId } from 'react';

/**
 * Campo de formulario con etiqueta y error.
 * as: 'input' (por defecto) | 'textarea' | 'select'
 * Para 'select', pasa las <option> como children.
 */
export default function Field({ label, as: Control = 'input', error, children, ...props }) {
  const id = useId();
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <Control
        id={id}
        className="field__control"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-err` : undefined}
        {...props}
      >
        {children}
      </Control>
      {error && (
        <span id={`${id}-err`} className="field__error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
