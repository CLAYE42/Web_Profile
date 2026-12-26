import { act, renderHook } from "@testing-library/react";
import useNavVisibility, { INTRO_MS } from "./useNavVisibility";

let report;
const original = window.IntersectionObserver;

beforeEach(() => {
  jest.useFakeTimers();
  document.body.innerHTML = '<section id="home"></section>';
  window.IntersectionObserver = class {
    constructor(callback) { report = (ratio) => callback([{ intersectionRatio: ratio }]); }
    observe() {}
    disconnect() {}
  };
});

afterEach(() => {
  jest.useRealTimers();
  if (original) window.IntersectionObserver = original;
  else delete window.IntersectionObserver;
});

test("shows on load, hides over the graph, returns on scroll and hides again", () => {
  const { result } = renderHook(() => useNavVisibility("home"));
  act(() => report(1));
  expect(result.current).toBe(true);
  act(() => jest.advanceTimersByTime(INTRO_MS));
  expect(result.current).toBe(false);
  act(() => report(0.5));
  expect(result.current).toBe(true);
  act(() => report(1));
  expect(result.current).toBe(false);
});

test("stays visible where IntersectionObserver is not supported", () => {
  delete window.IntersectionObserver;
  const { result } = renderHook(() => useNavVisibility("home"));
  act(() => jest.advanceTimersByTime(INTRO_MS));
  expect(result.current).toBe(true);
});
