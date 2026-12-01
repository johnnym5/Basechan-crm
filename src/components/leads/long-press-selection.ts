type Point = { x: number; y: number };

export function createLongPressSelection(onSelect: () => void, delayMs = 550, movementThreshold = 10) {
  let start: Point | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let cleanupTimer: ReturnType<typeof setTimeout> | null = null;
  let suppressClick = false;

  const clearTimer = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };

  const clearCleanupTimer = () => {
    if (cleanupTimer) clearTimeout(cleanupTimer);
    cleanupTimer = null;
  };

  const resetClickSuppressionSoon = () => {
    clearCleanupTimer();
    cleanupTimer = setTimeout(() => {
      suppressClick = false;
      cleanupTimer = null;
    }, 0);
  };

  return {
    pointerDown(pointerType: string, x: number, y: number) {
      if (pointerType !== "touch") return;
      clearTimer();
      clearCleanupTimer();
      suppressClick = false;
      start = { x, y };
      timer = setTimeout(() => {
        timer = null;
        suppressClick = true;
        onSelect();
      }, delayMs);
    },
    pointerMove(pointerType: string, x: number, y: number) {
      if (pointerType !== "touch" || !start) return;
      if (Math.abs(x - start.x) > movementThreshold || Math.abs(y - start.y) > movementThreshold) {
        clearTimer();
        start = null;
        suppressClick = true;
      }
    },
    pointerUp() {
      clearTimer();
      start = null;
      if (suppressClick) resetClickSuppressionSoon();
      return suppressClick;
    },
    cancelPending() {
      clearTimer();
      start = null;
    },
    pointerCancel() {
      clearTimer();
      clearCleanupTimer();
      start = null;
      suppressClick = false;
    },
    consumeClick() {
      if (!suppressClick) return false;
      suppressClick = false;
      clearCleanupTimer();
      return true;
    },
    dispose() {
      clearTimer();
      clearCleanupTimer();
      start = null;
      suppressClick = false;
    },
  };
}
