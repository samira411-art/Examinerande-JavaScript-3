// Fält med etikett och felmeddelande, kopplat med aria för skärmläsare.
export default function FormField({ id, label, error, hint, as = 'input', ...props }) {
  const Tag = as;
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...props} />
      {hint && !error && <small id={`${id}-hint`} className="field__hint">{hint}</small>}
      {error && <small id={`${id}-error`} className="field__error">{error}</small>}
    </div>
  );
}
