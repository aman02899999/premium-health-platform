import { createHash } from "node:crypto";
import { CONCEPTS } from "./evergreen-pack";
import bank from "../../../docs/marketing/evergreen-captions.json";

export function reviewableCampaigns() {
  return CONCEPTS.map(concept => {
    const captions = concept.captions.map(n => {
      const id = "rfc-evergreen-" + String(n).padStart(2,"0");
      const caption = bank.items.find(c => c.id === id && c.status === "draft");
      if (!caption) throw new Error("Missing draft: " + id);
      return caption;
    });
    const version = createHash("sha256").update(JSON.stringify({schema:1,concept,captions})).digest("hex");
    return {concept,captions,version};
  });
}

export function reviewMatches(value: unknown, version: string): boolean {
  return !!value && typeof value === "object" && "version" in value && value.version === version &&
    "approved" in value && value.approved === true;
}
