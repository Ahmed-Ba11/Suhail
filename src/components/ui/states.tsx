"use client";
import { Button } from "glisse";
import type { ReactNode } from "react";

/** Nothing to show — always says why and what to do next. */
export function EmptyState({ title, body, children }: { title: string; body?: string; children?: ReactNode }) {
  return (
    <div className="state" role="status">
      <h3>{title}</h3>
      {body && <p>{body}</p>}
      {children && <div className="fups">{children}</div>}
    </div>
  );
}

/** Failure — the request is kept; one primary retry. */
export function ErrorState({ title, body, onRetry, retryLabel = "حاول مرة ثانية" }: { title: string; body?: string; onRetry?: () => void; retryLabel?: string }) {
  return (
    <div className="state" role="alert">
      <h3>{title}</h3>
      {body && <p>{body}</p>}
      {onRetry && <div className="retry"><Button variant="filled" size="lg" onClick={onRetry}>{retryLabel}</Button></div>}
    </div>
  );
}

/** Loading placeholder in the shape of a result card. */
export function Skeleton() {
  return <div className="skel" aria-hidden="true"><div className="ph" /><i /><i /></div>;
}
