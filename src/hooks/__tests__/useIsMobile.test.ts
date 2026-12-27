import { describe, it, expect, vi, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useIsMobile } from "../useIsMobile";

function mockMatchMedia(initial: boolean) {
  let listener: ((event: { matches: boolean }) => void) | undefined;
  const removeEventListener = vi.fn();
  vi.spyOn(window, "matchMedia").mockImplementation(
    () =>
      ({
        matches: initial,
        addEventListener: (_: string, fn: typeof listener) => {
          listener = fn;
        },
        removeEventListener,
      }) as unknown as MediaQueryList,
  );
  return {
    change: (matches: boolean) => act(() => listener?.({ matches })),
    removeEventListener,
  };
}

describe("useIsMobile", () => {
  afterEach(() => vi.restoreAllMocks());

  it("should follow the breakpoint when it is crossed", () => {
    const media = mockMatchMedia(true);
    const { result, unmount } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);

    media.change(false);
    expect(result.current).toBe(false);

    unmount();
    expect(media.removeEventListener).toHaveBeenCalled();
  });
});
