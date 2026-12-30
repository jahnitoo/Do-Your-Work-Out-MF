interface Props {
  id: string;
  kind: "block" | "exercise" | "set";
  label: string;
  sub?: string;
  checked: boolean;
  onToggle: (id: string) => void;
}

export function Check({ id, kind, label, sub, checked, onToggle }: Props) {
  return (
    <button className={`check check-${kind}`} role="checkbox" aria-checked={checked} data-id={id} onClick={() => onToggle(id)}>
      <svg className="check-box" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="1.5" y="1.5" width="21" height="21" rx="5" />
        {checked && <path d="M6.5 12.5l3.8 3.8 7.4-8.2" />}
      </svg>
      <span className="check-text">
        <span className="check-label">{label}</span>
        {sub && <span className="check-sub">{sub}</span>}
      </span>
    </button>
  );
}
