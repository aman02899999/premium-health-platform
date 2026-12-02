import "server-only";
import { spawn } from "node:child_process";
import { evaluate, parseFfmpegLog, type Expect, type QcReport } from "./qc";

/** Decodes the whole file once with ffmpeg and returns the QC report. */
export function inspectVideo(ffmpeg: string, file: string, expect: Expect): Promise<QcReport & { log: string }> {
  return new Promise((resolve, reject) => {
    const args = ["-hide_banner", "-i", file, "-vf", "blackdetect=d=0.3:pix_th=0.08", "-af", "volumedetect", "-f", "null", "-"];
    const child = spawn(ffmpeg, args, { stdio: ["ignore", "ignore", "pipe"] });
    let log = "";
    child.stderr.on("data", (d) => (log += d));
    const timer = setTimeout(() => child.kill("SIGKILL"), 300_000);
    child.on("error", (e) => (clearTimeout(timer), reject(e)));
    child.on("close", () => {
      clearTimeout(timer);
      resolve({ ...evaluate(parseFfmpegLog(log), expect), log: log.slice(-4000) });
    });
  });
}
