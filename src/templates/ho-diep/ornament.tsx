import { HoDiepMarker } from "./marker";

/** Bông lan giữa hai vân vàng gãy khúc như vân đá. */
export const HoDiepOrnament = () => (
  <span className="flex items-center gap-2 [&>svg:nth-child(2)]:size-14">
    <svg width="96" height="26" viewBox="0 0 96 26" fill="none" stroke="#B8934A" strokeWidth="1.400"><path d="M0 18L22 10L36 16L58 7L74 13L96 12M36 16L46 24M58 7L64 1" /></svg>
    <HoDiepMarker />
    <svg width="96" height="26" viewBox="0 0 96 26" fill="none" stroke="#B8934A" strokeWidth="1.400"><path d="M0 12L20 15L38 6L56 14L76 8L96 16M38 6L48 1M56 14L62 23" /></svg>
  </span>
);
