export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "GitHub username",
  disabled,
  buttonLabel = "Evaluate",
}) {
  function handleSubmit(e) {
    e.preventDefault();
    onSubmit?.();
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "flex",
        gap: "0.65rem",
        flexWrap: "wrap",
        alignItems: "center",
      }}
    >
      <input
        className="input"
        type="text"
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-label="GitHub username"
      />
      <button
        type="submit"
        className="btn btn-primary"
        disabled={disabled || !String(value).trim()}
      >
        {buttonLabel}
      </button>
    </form>
  );
}
