"use client";
import {useState} from "react";

const SERVICES=[["youtube","YouTube"],["instagram","Instagram"],["facebook","Facebook"],["whatsapp","WhatsApp"],["database","Database"],["email","Email"],["privateVideo","Private video storage"]] as const;
type Report={retention?:{total:number;cancelledCandidates:number;protected:number;abandonedUploads:number;mode:"audit-only"}|null;checkedAt:string;connections:Record<string,string>;publishing:{paused:boolean;youtube:boolean;instagram:boolean;facebook:boolean}};
export function SocialConnections(){
 const [report,setReport]=useState<Report|null>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 async function check(){
  setBusy(true);setError("");setReport(null);
  try{
   const response=await fetch("/api/admin/social/connections",{method:"POST",cache:"no-store",signal:AbortSignal.timeout(45000)});
   if(!response.ok)throw Error("Unavailable");
   const data=await response.json() as Report;
   if(!data.connections||!data.publishing||!Number.isFinite(Date.parse(data.checkedAt)))throw Error("Invalid report");
   setReport(data);
  }catch{setError("Connection check unavailable. Try again; no messages or posts were sent by this check.");}
  finally{setBusy(false);}
 }
 return <section className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4" aria-label="API connections">
  <div className="flex flex-wrap items-center justify-between gap-3">
   <div><h3 className="text-sm font-bold text-white">Integration centre</h3><p className="mt-1 text-xs text-white/60">Checks existing server credentials without publishing or sending messages.</p></div>
   <button type="button" disabled={busy} onClick={()=>void check()} className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{busy?"Checking…":"Check connections"}</button>
  </div>
  <div role="status" aria-live="polite">
   {error&&<p className="mt-3 text-sm text-amber-200">{error}</p>}
   {report&&<><p className="mt-3 text-xs text-white/60">Checked {new Date(report.checkedAt).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})} IST. Connected means identity or database access verified, not publishing permission.</p>
   <dl className="mt-3 grid gap-2 sm:grid-cols-2">{SERVICES.map(([key,label])=><div key={key} className="rounded-lg border border-white/10 p-3"><dt className="text-xs text-white/60">{label}</dt><dd className={report.connections[key]==="connected"?"font-semibold text-emerald-300":"font-semibold text-white/85"}>{report.connections[key]??"unverified"}</dd></div>)}</dl>
   <h4 className="mt-4 text-xs font-semibold text-white">Private recording retention audit</h4>
   {report.retention?<dl className="mt-2 grid grid-cols-2 gap-2 text-xs text-white/80"><div><dt>Recorded clips</dt><dd>{report.retention.total}</dd></div><div><dt>Protected from cleanup</dt><dd>{report.retention.protected}</dd></div><div><dt>Cancelled cleanup candidates</dt><dd>{report.retention.cancelledCandidates}</dd></div><div><dt>Abandoned uploads for review</dt><dd>{report.retention.abandonedUploads}</dd></div></dl>:<p className="text-xs text-amber-200">Retention audit unavailable.</p>}
   <p className="mt-1 text-xs text-white/60">Database records only, not storage byte usage. Audit mode never deletes files.</p>
   <h4 className="mt-4 text-xs font-semibold text-white">Server publication switches</h4>
   <p className="mt-1 text-xs text-white/60">Enabled is not proof of scheduler activation or valid publishing permissions. Individual content approval is still required.</p>
   <ul className="mt-2 space-y-1 text-xs text-white/80">{(["youtube","instagram","facebook"] as const).map(p=><li key={p}>{p}: {report.publishing[p]?"enabled":"disabled"}</li>)}<li>Global pause: {report.publishing.paused?"on":"off"}</li></ul></>}
  </div>
 </section>;
}
