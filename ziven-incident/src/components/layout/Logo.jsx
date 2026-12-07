export default function Logo() {
  return (
    <span className="brand">
      <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="none" stroke="var(--c5)" strokeWidth="1.5" />
        <path
          d="M9.5 10.5h13l-13 11h13"
          fill="none"
          stroke="var(--c5)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="23" cy="9" r="2.4" fill="var(--c4)" />
      </svg>
      <span>
        Ziven <em>Incident</em>
      </span>
    </span>
  );
}
