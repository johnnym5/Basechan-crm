import { afterEach, describe, expect, it, vi } from "vitest";
import { createLongPressSelection } from "./long-press-selection";

describe("lead long-press selection", () => {
  afterEach(() => vi.useRealTimers());

  it("selects after a stationary touch hold and suppresses the release click", () => {
    vi.useFakeTimers();
    const select = vi.fn();
    const gesture = createLongPressSelection(select);

    gesture.pointerDown("touch", 20, 30);
    vi.advanceTimersByTime(550);

    expect(select).toHaveBeenCalledOnce();
    expect(gesture.pointerUp()).toBe(true);
    expect(gesture.consumeClick()).toBe(true);
    expect(gesture.consumeClick()).toBe(false);
    gesture.dispose();
  });

  it("keeps a normal touch tap available to open the lead", () => {
    vi.useFakeTimers();
    const select = vi.fn();
    const gesture = createLongPressSelection(select);

    gesture.pointerDown("touch", 20, 30);

    expect(gesture.pointerUp()).toBe(false);
    expect(gesture.consumeClick()).toBe(false);
    expect(select).not.toHaveBeenCalled();
    gesture.dispose();
  });

  it("cancels selection and suppresses click when the touch moves to scroll", () => {
    vi.useFakeTimers();
    const select = vi.fn();
    const gesture = createLongPressSelection(select);

    gesture.pointerDown("touch", 20, 30);
    gesture.pointerMove("touch", 20, 42);
    vi.advanceTimersByTime(600);

    expect(select).not.toHaveBeenCalled();
    expect(gesture.pointerUp()).toBe(true);
    expect(gesture.consumeClick()).toBe(true);
    gesture.dispose();
  });

  it("does not treat mouse input as a long press", () => {
    vi.useFakeTimers();
    const select = vi.fn();
    const gesture = createLongPressSelection(select);

    gesture.pointerDown("mouse", 20, 30);
    vi.advanceTimersByTime(600);

    expect(gesture.pointerUp()).toBe(false);
    expect(select).not.toHaveBeenCalled();
    gesture.dispose();
  });
});
