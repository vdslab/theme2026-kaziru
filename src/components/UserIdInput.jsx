export default function UserIdInput({
  username,
  setUsername,
  handleFetchRate,
  handleFetchSubmissions,
  rateError,
  isLoading = false,
}) {
  const handleSubmit = () => {
    handleFetchRate();
    handleFetchSubmissions();
  };

  return (
    <form
      className="username-bar"
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}
    >
      <label className="username-field">
        <span className="username-input-wrap">
          <svg
            aria-hidden="true"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 21a8 8 0 0 0-16 0" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <input
            className={`username-input${rateError ? " username-input--error" : ""}`}
            type="text"
            placeholder="AtCoder ユーザーID"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            aria-invalid={Boolean(rateError)}
            aria-describedby={rateError ? "username-error" : undefined}
            autoComplete="off"
          />
          <button
            className={`username-button${isLoading ? " username-button--loading" : ""}`}
            type="submit"
            disabled={isLoading || !username.trim()}
            aria-label="データを読み込む"
          >
            {isLoading ? (
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="8" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="6" />
                <line x1="21" y1="21" x2="17.61" y2="17.61" />
              </svg>
            )}
          </button>
        </span>
      </label>
      {rateError && (
        <span id="username-error" className="username-error">
          {rateError}
        </span>
      )}
    </form>
  );
}
