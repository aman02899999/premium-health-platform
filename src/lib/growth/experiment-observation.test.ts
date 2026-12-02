import { describe, expect, it } from "vitest";
import { observeExperiment, type Observation } from "./experiment-observation";

const sentAt = "2026-11-25T10:00:00Z";
const now = new Date("2026-12-02T10:00:00Z");
const options = { planned: true, sealed: true, recurring: false, expectedRecipients: 2, now };
const a: Observation = { address: "a@example.com", variant: "A", status: "sent", sentAt, firstClickAt: "2026-11-26T10:00:00Z" };
const b: Observation = { address: "b@example.com", variant: "B", status: "sent", sentAt, firstClickAt: null };

describe("fixed experiment observations", () => {
  it("accepts a unique complete cohort exactly at the follow-up boundary", () => {
    expect(observeExperiment([a,b], options)).toMatchObject({ready:true,a:{recipients:1,clicked:1},b:{recipients:1,clicked:0}});
  });
  it("rejects unplanned, unsealed and recurring experiments", () => {
    for (const change of [{planned:false},{sealed:false},{recurring:true}]) {
      expect(observeExperiment([a,b], {...options,...change}).ready).toBe(false);
    }
  });
  it("rejects missing or duplicate addresses including cross-variant duplicates", () => {
    expect(observeExperiment([a],options).ready).toBe(false);
    expect(observeExperiment([a,{...b,address:" A@EXAMPLE.COM "}],options).ready).toBe(false);
    expect(observeExperiment([a,{...b,address:""}],options).ready).toBe(false);
  });
  it("does not silently omit unsuccessful sends", () => {
    for (const status of ["pending","failed","cancelled"] as const) {
      expect(observeExperiment([a,{...b,status}],options).ready).toBe(false);
    }
  });
  it("requires seven full days of observation for every recipient", () => {
    expect(observeExperiment([a,b],{...options,now:new Date(now.getTime()-1)}).ready).toBe(false);
    expect(observeExperiment([a,{...b,sentAt:"invalid"}],options).ready).toBe(false);
  });
  it("excludes late clicks and rejects impossible click times", () => {
    const later = {...options,now:new Date("2026-12-10T10:00:00Z")};
    expect(observeExperiment([{...a,firstClickAt:"2026-12-03T10:00:00Z"},b],later)).toMatchObject({ready:true,a:{recipients:1,clicked:0}});
    expect(observeExperiment([{...a,firstClickAt:"2026-11-24T10:00:00Z"},b],later).ready).toBe(false);
    expect(observeExperiment([{...a,firstClickAt:"2026-12-11T10:00:00Z"},b],later).ready).toBe(false);
  });
});
