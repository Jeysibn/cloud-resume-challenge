import { useCallback, useEffect, useRef, useState } from "react";

/** One beat of a simulated workflow. `edge` is the connection a packet travels. */
export interface TraceStep {
  edge?: string;
  node: string;
  title: string;
  text: string;
}

export interface TraceView {
  index: number;
  /** 0..1 progress of the packet along the step's edge. */
  local: number;
  idle: boolean;
}

export const STEP_MS = 1500;

export function viewAt(pos: number): TraceView {
  if (pos < 0) return { index: -1, local: 0, idle: true };
  const index = Math.floor(pos);
  return { index, local: pos - index, idle: false };
}

/** Map an external 0..1 scroll progress to a trace position (scrubbed mode). */
export function scrubPos(progress: number, count: number) {
  if (progress <= 0.001) return -1;
  return Math.min(progress * count, count - 0.001);
}

/**
 * Local, deterministic timeline for illustrative workflows. Nothing here
 * touches the network. With `reduced` set, steps jump to their end state and
 * never animate.
 */
export function useTrace(count: number, reduced: boolean, haltAt: number | null = null) {
  const [pos, setPos] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const limit = useRef(count);
  const cap = haltAt === null ? count : Math.min(count, haltAt + 1);

  useEffect(() => {
    if (!playing) return;
    let prev = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const dt = Math.min(64, now - prev);
      prev = now;
      let stop = false;
      setPos((p) => {
        const next = p + dt / STEP_MS;
        if (next >= limit.current) {
          stop = true;
          return limit.current - 0.001;
        }
        return next;
      });
      if (stop) setPlaying(false);
      else id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);

  const goto = useCallback(
    (i: number) => {
      const index = Math.max(0, Math.min(i, cap - 1));
      if (reduced) {
        setPlaying(false);
        setPos(index + 0.999);
        return;
      }
      limit.current = index + 1;
      setPos(index);
      setPlaying(true);
    },
    [cap, reduced],
  );

  const view = viewAt(pos);
  const finished = view.index >= cap - 1 && view.local > 0.99;
  const play = useCallback(() => {
    if (reduced) {
      goto(finished || view.idle ? 0 : view.index + 1);
      return;
    }
    if (playing) {
      setPlaying(false);
      return;
    }
    limit.current = cap;
    setPos((p) => (p < 0 || p >= cap - 0.01 ? 0 : p));
    setPlaying(true);
  }, [cap, finished, goto, playing, reduced, view.idle, view.index]);
  const next = useCallback(() => {
    setPlaying(false);
    goto(view.idle ? 0 : finished ? 0 : view.index + 1);
  }, [finished, goto, view.idle, view.index]);
  const reset = useCallback(() => {
    setPlaying(false);
    setPos(-1);
  }, []);

  return { view, playing, finished, play, next, goto, reset, cap };
}
