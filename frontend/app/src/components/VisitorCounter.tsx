import { useCallback, useEffect, useId, useRef, useState } from "react";
import { fetchVisitorStatus, isApiConfigured, registerVisit } from "../api";
const VISITOR_KEY = "jeysibn.visitor-id.v1";
const NOTICE_KEY = "jeysibn.visitor-notice.v1";
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function noticeSeen(): boolean {
  try {
    return window.localStorage.getItem(NOTICE_KEY) === "seen";
  } catch {
    return false;
  }
}

function visitorId(): string | null {
  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing && UUID_V4.test(existing)) return existing;
    if (typeof crypto === "undefined" || !crypto.randomUUID) return null;
    const next = crypto.randomUUID();
    if (!UUID_V4.test(next)) return null;
    window.localStorage.setItem(VISITOR_KEY, next);
    return window.localStorage.getItem(VISITOR_KEY) === next ? next : null;
  } catch {
    return null;
  }
}

export function VisitorCounter() {
  const configured = isApiConfigured();
  const [count, setCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState(false);
  const [registrationSupported, setRegistrationSupported] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const loadCount = useCallback(async (signal?: AbortSignal) => {
    try {
      const status = await fetchVisitorStatus(signal);
      if (signal?.aborted) return;
      setCount(status.count);
      setRegistrationSupported(status.supportsBrowserRegistration);
    } catch {
      if (!signal?.aborted) setError(true);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (configured && !noticeSeen() && !dialog.current?.open) {
      dialog.current?.showModal();
    }
  }, [configured]);

  useEffect(() => {
    const controller = configured ? new AbortController() : null;
    if (controller) void Promise.resolve().then(() => loadCount(controller.signal));
    return () => {
      controller?.abort();
    };
  }, [configured, loadCount]);

  useEffect(() => {
    if (!configured || !registrationSupported) return;
    const controller = new AbortController();
    void Promise.resolve().then(async () => {
      if (controller.signal.aborted) return;
      const id = visitorId();
      if (!id) return;
      try {
        const result = await registerVisit(id, controller.signal);
        if (!controller.signal.aborted) setCount(result.count);
      } catch {
        // Keep the successfully fetched total visible if registration fails.
      }
    });
    return () => controller.abort();
  }, [configured, registrationSupported]);

  function retryCount() {
    setLoading(true);
    setError(false);
    void loadCount();
  }

  function acknowledgeNotice() {
    try {
      window.localStorage.setItem(NOTICE_KEY, "seen");
    } catch {
      // Storage blocked: the notice may show again next visit.
    }
  }

  return (
    <div className="visitor-counter" aria-label="Visitor count">
      <button
        type="button"
        className="visitor-privacy-trigger"
        aria-label="Visitor privacy notice"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
      </button>
      <p className="visitor-count" role="status" aria-busy={loading}>
        <span>{!configured || error && count === null ? "Visits unavailable" : loading && count === null ? "Loading recorded visits" : count === null ? "Visits unavailable" : `${count.toLocaleString()} recorded visits`}</span>
      </p>
      {error && count === null && <button type="button" className="visitor-text-button" onClick={retryCount}>Retry</button>}
      <dialog ref={dialog} onClose={acknowledgeNotice} className="inspection-dialog visitor-privacy-dialog" aria-labelledby={titleId}>
        <article>
          <header>
            <h2 id={titleId}>Visitor privacy</h2>
            <form method="dialog"><button type="submit">Close</button></form>
          </header>
          <p className="visitor-privacy-intro">This portfolio records visits using a hashed browser ID (UUID).</p>
          <details className="visitor-privacy-details">
            <summary>What we store</summary>
            <p>Your browser saves a random UUID. The server keeps a keyed hash of it and visit activity for 30 days after your last recorded visit.</p>
            <p>A separate daily hash of your IP address limits repeat counts from the same network.</p>
            <p>To stop being recognized, clear this site's data in your browser.</p>
          </details>
          <form method="dialog">
            <button type="submit" className="visitor-button" onClick={acknowledgeNotice}>Got it</button>
          </form>
          <p className="visitor-privacy-note">Review this notice anytime using the eye icon by the public count.</p>
        </article>
      </dialog>
    </div>
  );
}
