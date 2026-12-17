import{d as M,g as H,f as A,b as n,q as y,r as S,s as R,t as q,v as E,w as C}from"./index-DDSJtPDN.js";import{s as h,a as D,f as I,b as w,t as N,c as d,m as u,q as O,r as b}from"./ui-D_EHwwFb.js";async function Q(f,l){f.innerHTML='<div class="max-w-4xl mx-auto px-4 sm:px-6 py-8"><p class="animate-pulse text-ink-faint">Loading…</p></div>';const[t,$,x]=await Promise.all([M(l),H(),A()]),g=$.find(e=>e.slug===t.client);let m="overview";function v(){f.innerHTML=`
      <div class="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <a href="#/workspace" class="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-brand-primary transition-colors mb-4">${n.chevronRight} Workspace</a>
        <div class="flex items-start justify-between gap-4 mb-6">
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <span aria-hidden="true" class="h-5 w-1 rounded-full bg-linear-to-b from-brand-primary to-accent-violet"></span>
              <h1 class="text-xl font-bold font-display text-ink">${t.title}</h1>
              ${h(t.status)}
              ${t.is_sample?D():""}
            </div>
            <p class="text-sm text-ink-muted mt-1">${(g==null?void 0:g.name)||t.client} · ${I(t.period_start,t.period_end)}</p>
          </div>
          <a href="#/report/${l}" class="flex-shrink-0">${w("View report",{variant:"secondary",icon:n.eye,size:"sm"})}</a>
        </div>

        ${N([{id:"overview",label:"Overview"},{id:"ai",label:"AI"},{id:"quality",label:"Data Quality"},{id:"audit",label:"Audit Log"}],m)}

        <div id="tab-content"></div>
      </div>`,f.querySelectorAll("[data-tab]").forEach(a=>{a.addEventListener("click",()=>{m=a.dataset.tab,v()})});const e=document.getElementById("tab-content");m==="overview"?k(e):m==="ai"?L(e):m==="quality"?T(e):m==="audit"&&_(e)}function k(e){var a,s,o,p;e.innerHTML=`
      <div class="space-y-4">
        ${d(`<div class="p-4 space-y-4">
          <h3 class="text-sm font-semibold text-ink">Report Settings</h3>
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div><span class="text-ink-muted">Created:</span> <span class="text-ink">${u((a=t.created)==null?void 0:a.slice(0,10))}</span></div>
            <div><span class="text-ink-muted">Updated:</span> <span class="text-ink">${u((s=t.updated)==null?void 0:s.slice(0,10))}</span></div>
            <div><span class="text-ink-muted">Sample data:</span> <span class="text-ink">${t.is_sample?"Yes":"No"}</span></div>
            <div><span class="text-ink-muted">AI allowed:</span> <span class="text-ink">${t.ai_allowed?"Yes":"No"}</span></div>
          </div>
        </div>`)}

        ${d(`<div class="p-4 space-y-4">
          <h3 class="text-sm font-semibold text-ink">Status</h3>
          <div class="flex items-center gap-3">
            <span class="text-sm text-ink-muted">Current: ${h(t.status)}</span>
            <button id="toggle-status" class="text-sm text-brand-primary hover:underline">
              ${t.status==="draft"?"Mark as ready":"Revert to draft"}
            </button>
          </div>
        </div>`)}

        ${t.is_sample?"":d(`<div class="p-4 space-y-3">
          <h3 class="text-sm font-semibold text-ink">AI Data Policy</h3>
          <div id="ai-toggle-area">
            ${O("ai-allowed","Allow AI on this report's data (free tier)",t.ai_allowed,{warning:t.ai_allowed?"":"Google's free tier may use submitted content to improve its products. For production, switch to AI_PROVIDER=claude."})}
            ${t.ai_allowed&&t.ai_allowed_at?`<p class="text-xs text-ink-faint mt-2">Enabled on ${u(t.ai_allowed_at.slice(0,10))}</p>`:""}
          </div>
        </div>`)}

        ${d(`<div class="p-4">
          <h3 class="text-sm font-semibold text-ink mb-3">Quick Links</h3>
          <div class="flex gap-3">
            <a href="#/report/${l}">${w("View report",{variant:"secondary",icon:n.eye,size:"sm"})}</a>
            <a href="#/workspace/report/${l}/review">${w("Review summaries",{variant:"secondary",icon:n.sparkles,size:"sm"})}</a>
          </div>
        </div>`)}
      </div>`,(o=e.querySelector("#toggle-status"))==null||o.addEventListener("click",async()=>{const c=t.status==="draft"?"ready":"draft";await y(l,{status:c}),t.status=c,v()}),(p=e.querySelector("#ai-allowed"))==null||p.addEventListener("change",async c=>{const i=c.target.checked;await y(l,{ai_allowed:i,ai_allowed_at:i?new Date().toISOString():null}),t.ai_allowed=i,i&&(t.ai_allowed_at=new Date().toISOString()),v()})}function L(e){var o,p,c;const a=x.available,s=a&&(t.is_sample||t.ai_allowed);if(e.innerHTML=`
      <div class="space-y-4">
        ${d(`<div class="p-4 flex items-center gap-3">
          <span class="${a?"text-positive":"text-warning"}">${a?n.checkCircle:n.alertTriangle}</span>
          <div>
            <p class="text-sm font-medium text-ink">${a?`AI ready — ${x.provider} · ${x.model}`:x.message}</p>
            ${!t.is_sample&&!t.ai_allowed?'<p class="text-xs text-warning">AI is off for this report (real data, free-tier rule). Enable in Overview tab.</p>':""}
          </div>
        </div>`)}

        ${s?`
          ${d(`<div class="p-4 space-y-4">
            <h3 class="text-sm font-semibold text-ink">Run AI</h3>
            <div class="flex flex-wrap gap-3">
              <button id="run-tags" class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-linear-to-r from-brand-primary to-accent-violet text-white shadow-sm shadow-brand-primary/25 hover:brightness-105 transition-all">${n.sparkles} Tag mentions</button>
              <button id="run-summaries" class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-linear-to-r from-brand-primary to-accent-teal text-white shadow-sm shadow-brand-primary/25 hover:brightness-105 transition-all">${n.sparkles} Generate summaries</button>
              <button id="run-narratives" class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-linear-to-r from-accent-violet to-accent-pink text-white shadow-sm shadow-accent-violet/25 hover:brightness-105 transition-all">${n.sparkles} Find narratives</button>
            </div>
            <div id="ai-progress" class="hidden"></div>
          </div>`)}
        `:""}

        ${d(`<div class="p-4">
          <a href="#/workspace/report/${l}/review" class="inline-flex items-center gap-2 text-sm text-brand-primary hover:underline">${n.sparkles} Review AI summaries</a>
        </div>`)}
      </div>`,s){const i=e.querySelector("#ai-progress");(o=e.querySelector("#run-tags"))==null||o.addEventListener("click",async()=>{i.classList.remove("hidden"),i.innerHTML='<p class="text-sm text-ink-muted animate-pulse">Tagging mentions…</p>';try{await S(l,r=>{i.innerHTML=`<div class="space-y-2">
              <p class="text-sm text-ink">Tagging: ${r.done}/${r.total} batches</p>
              ${b(r.done,r.total)}
            </div>`}),i.innerHTML=`<p class="text-sm text-positive flex items-center gap-1">${n.checkCircle} Tagging complete</p>`}catch(r){i.innerHTML=`<p class="text-sm text-negative">${r.message}</p>`}}),(p=e.querySelector("#run-summaries"))==null||p.addEventListener("click",async()=>{i.classList.remove("hidden"),i.innerHTML='<p class="text-sm text-ink-muted animate-pulse">Generating summaries…</p>';try{await R(l,r=>{i.innerHTML=`<div class="space-y-2">
              <p class="text-sm text-ink">Summaries: ${r.done}/${r.total}</p>
              ${b(r.done,r.total)}
            </div>`}),i.innerHTML=`<p class="text-sm text-positive flex items-center gap-1">${n.checkCircle} Summaries generated</p>`}catch(r){i.innerHTML=`<p class="text-sm text-negative">${r.message}</p>`}}),(c=e.querySelector("#run-narratives"))==null||c.addEventListener("click",async()=>{i.classList.remove("hidden"),i.innerHTML='<p class="text-sm text-ink-muted animate-pulse">Finding narratives…</p>';try{await q(l),i.innerHTML=`<p class="text-sm text-positive flex items-center gap-1">${n.checkCircle} Narratives found</p>`}catch(r){i.innerHTML=`<p class="text-sm text-negative">${r.message}</p>`}})}}async function T(e){e.innerHTML='<p class="animate-pulse text-ink-faint text-sm">Loading…</p>';try{const a=await E(l);if(!a||a.length===0){e.innerHTML=d(`<div class="p-6 text-center"><span class="text-positive">${n.checkCircle}</span><p class="text-sm text-ink-muted mt-2">No data quality issues</p></div>`);return}e.innerHTML=`<div class="space-y-3">${a.map(s=>{var c;const o={error:"text-negative bg-negative/10",warning:"text-warning bg-warning/10",info:"text-info bg-info/10"},p={error:n.alertTriangle,warning:n.alertTriangle,info:n.info};return d(`<div class="p-4">
          <div class="flex items-start gap-3">
            <span class="flex-shrink-0 w-8 h-8 rounded-lg ${o[s.severity]||o.info} flex items-center justify-center">${p[s.severity]||p.info}</span>
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="text-xs font-mono px-1.5 py-0.5 rounded bg-surface-alt text-ink-muted">${s.type}</span>
                <span class="text-xs text-ink-faint">${s.severity}</span>
              </div>
              <p class="text-sm text-ink mt-1">${s.message}</p>
              ${(c=s.affected_rows||s.affected_posts)!=null&&c.length?`<p class="text-xs text-ink-faint mt-1">Affected: ${(s.affected_rows||s.affected_posts).join(", ")}</p>`:""}
            </div>
          </div>
        </div>`)}).join("")}</div>`}catch(a){e.innerHTML=`<p class="text-sm text-negative">${a.message}</p>`}}async function _(e){e.innerHTML='<p class="animate-pulse text-ink-faint text-sm">Loading…</p>';try{const a=await C(l);if(!a||a.length===0){e.innerHTML=d('<div class="p-6 text-center"><p class="text-sm text-ink-muted">No audit entries</p></div>');return}e.innerHTML=d(`<div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead><tr class="bg-surface-alt border-b border-border">
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">Time</th>
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">Action</th>
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">Target</th>
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">Details</th>
          </tr></thead>
          <tbody class="divide-y divide-border">
            ${a.map(s=>`<tr class="hover:bg-surface-alt/50">
              <td class="px-3 py-2 text-ink-muted whitespace-nowrap">${u((s.timestamp||s.ts||"").slice(0,10))}</td>
              <td class="px-3 py-2"><span class="text-xs font-mono px-1.5 py-0.5 rounded bg-surface-alt">${s.action}</span></td>
              <td class="px-3 py-2 text-ink">${s.target||s.source||"—"}</td>
              <td class="px-3 py-2 text-ink-muted">${s.details||(s.rows!=null?s.rows+" rows":s.affected_rows!=null?s.affected_rows+" affected rows":"—")}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>`)}catch(a){e.innerHTML=`<p class="text-sm text-negative">${a.message}</p>`}}v()}export{Q as renderWorkspaceReport};
