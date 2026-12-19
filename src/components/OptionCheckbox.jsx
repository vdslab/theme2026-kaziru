import HoverHint from "./HoverHint";

export default function OptionCheckbox({ children, checked, disabled, disabledHint, onChange }) {
  const hint = disabled ? disabledHint : undefined;

  return (
    <HoverHint message={hint}>
      <label className="option-checkbox">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          aria-description={hint}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>{children}</span>
      </label>
    </HoverHint>
  );
}
