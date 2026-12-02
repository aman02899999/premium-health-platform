import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { filterGraph } from "./reel-video";
import { shortFilterGraph } from "../youtube/shorts-graph";

describe("optional narration mixing", () => {
  const frames = [{ scene: 0, seconds: 3 }, { scene: 1, seconds: 4 }];
  const graphs = (music: boolean, narration: boolean) => [
    filterGraph([3, 4], music, narration),
    shortFilterGraph(frames, music, narration).graph,
  ];

  it("preserves the music-only output when narration is absent", () => {
    for (const graph of graphs(true, false)) {
      expect(graph).toContain("[aout]");
      expect(graph).not.toContain("[mixed]");
      expect(graph).not.toContain("[voice]");
    }
  });

  it.each([true, false])("mixes narration with music or silence (music=%s)", (music) => {
    for (const graph of graphs(music, true)) {
      expect(graph).toContain("[3:a]aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo,apad,asplit=2[voice][key]");
      // The voice keys a sidechain compressor, so the music really ducks under speech.
      expect(graph).toMatch(/\[music\]\[key\]sidechaincompress=threshold=[\d.]+:ratio=\d+/);
      expect(graph).toContain("[bed][voice]amix=inputs=2");
      expect(graph).toMatch(/alimiter=limit=0\.\d+\[mixed\]$/);
    }
  });

  it("does not change the video duration", () => {
    expect(shortFilterGraph(frames, true, true).total).toBe(shortFilterGraph(frames, true).total);
  });
});
