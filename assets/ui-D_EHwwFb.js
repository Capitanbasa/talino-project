import{b as o}from"./index-DDSJtPDN.js";const c="en-PH";function u(e,t={}){if(e==null||isNaN(e))return"—";const n=Math.abs(e);return n>=1e9?`₱${(e/1e9).toFixed(t.decimals??2)}B`:n>=1e6?`₱${(e/1e6).toFixed(t.decimals??2)}M`:n>=1e3?`₱${(e/1e3).toFixed(t.decimals??1)}K`:`₱${e.toLocaleString(c)}`}function v(e,t={}){if(e==null||isNaN(e))return"—";const n=Math.abs(e);return n>=1e9?`${(e/1e9).toFixed(t.decimals??2)}B`:n>=1e6?`${(e/1e6).toFixed(t.decimals??1)}M`:n>=1e3?`${(e/1e3).toFixed(t.decimals??1)}K`:e.toLocaleString(c)}function h(e){return e==null||isNaN(e)?"—":Math.round(e).toLocaleString(c)}function w(e,t={}){return e==null||isNaN(e)?"—":`${(e>1?e:e*100).toFixed(t.decimals??1)}%`}function g(e){return e?new Date(e+"T00:00:00").toLocaleDateString(c,{month:"short",day:"numeric",year:"numeric"}):"—"}function $(e,t){if(!e||!t)return"—";const n=new Date(e+"T00:00:00"),r=new Date(t+"T00:00:00"),a=n.toLocaleDateString(c,{month:"short",year:"numeric"}),i=r.toLocaleDateString(c,{month:"short",year:"numeric"});return`${a} – ${i}`}function y(e){return e?new Date(e+"T00:00:00").toLocaleDateString(c,{month:"short",day:"numeric"}):""}const l={cyan:{bar:"from-brand-primary to-brand-secondary",chip:"from-brand-primary/25 to-brand-primary/5 text-brand-primary border-brand-primary/30",dot:"bg-brand-primary",glow:"from-brand-primary/30 to-brand-primary/0"},violet:{bar:"from-accent-violet to-accent-pink",chip:"from-accent-violet/25 to-accent-pink/10 text-accent-violet border-accent-violet/30",dot:"bg-accent-violet",glow:"from-accent-violet/30 to-accent-violet/0"},pink:{bar:"from-accent-pink to-accent-amber",chip:"from-accent-pink/25 to-accent-amber/10 text-accent-pink border-accent-pink/30",dot:"bg-accent-pink",glow:"from-accent-pink/30 to-accent-pink/0"},amber:{bar:"from-accent-amber to-brand-secondary",chip:"from-accent-amber/25 to-brand-secondary/10 text-accent-amber border-accent-amber/30",dot:"bg-accent-amber",glow:"from-accent-amber/30 to-accent-amber/0"},teal:{bar:"from-accent-teal to-brand-primary",chip:"from-accent-teal/25 to-brand-primary/10 text-accent-teal border-accent-teal/30",dot:"bg-accent-teal",glow:"from-accent-teal/30 to-accent-teal/0"},sky:{bar:"from-accent-sky to-accent-violet",chip:"from-accent-sky/25 to-accent-violet/10 text-accent-sky border-accent-sky/30",dot:"bg-accent-sky",glow:"from-accent-sky/30 to-accent-sky/0"}},f=["cyan","violet","pink","amber","teal","sky"];function m(e){const t=String(e??"");let n=0;for(let r=0;r<t.length;r++)n=(n*31+t.charCodeAt(r))%100003;return l[f[n%f.length]]}function b(e,t){return e&&l[e]?l[e]:t!=null?m(t):l.cyan}function k(e,t={}){const n=t.class||"",r=t.id?`id="${t.id}"`:"",a=t.tone?`<span aria-hidden="true" class="pointer-events-none absolute inset-x-0 top-0 z-10 h-[3px] rounded-t-2xl bg-linear-to-r ${b(t.tone).bar}"></span>`:"";return`<div ${r} class="card relative bg-surface-raised border border-border rounded-2xl shadow-[0_1px_2px_rgba(20,19,31,0.04),0_18px_40px_-32px_rgba(20,19,31,0.45)] ${n}">${a}${e}</div>`}function _(e,t,n,r={}){const a=r.badge?`<span class="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-warning/10 text-warning border border-warning/20">${o.info} ${r.badge}</span>`:"",i=r.anchor?`id="${r.anchor}"`:"",s=b(r.tone,e);return`
    <div ${i} class="flex items-start gap-3 mb-4 scroll-mt-20">
      <span class="flex-shrink-0 w-9 h-9 rounded-xl border bg-linear-to-br ${s.chip} flex items-center justify-center text-sm font-bold font-display shadow-sm">${String(e).padStart(2,"0")}</span>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <h3 class="text-lg font-semibold text-ink font-display">${t}</h3>
          ${a}
        </div>
        ${n?`<p class="text-sm text-ink-muted mt-0.5">${n}</p>`:""}
      </div>
    </div>`}function S(e,t,n,r={}){const a=b(r.tone,e),i=n>0,s=i?"text-positive bg-positive/10":n<0?"text-negative bg-negative/10":"text-ink-muted bg-surface-alt",d=i?o.trendingUp:n<0?o.trendingDown:"",p=n!=null?`
    <div class="flex items-center gap-1.5 mt-2">
      <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-xs font-semibold ${s}">
        ${d?`<span class="w-3.5 h-3.5 [&_svg]:w-full [&_svg]:h-full">${d}</span>`:""}
        ${n>0?"+":""}${typeof n=="number"?n.toFixed(1)+"%":n}
      </span>
      ${r.deltaLabel?`<span class="text-xs text-ink-faint">${r.deltaLabel}</span>`:""}
    </div>`:"";return`
    <div class="group relative overflow-hidden p-4 bg-surface-raised border border-border rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/5" data-metric>
      <span aria-hidden="true" class="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r ${a.bar}"></span>
      <span aria-hidden="true" class="pointer-events-none absolute -right-8 -top-10 h-20 w-20 rounded-full bg-linear-to-br ${a.glow} blur-2xl opacity-70 transition-opacity duration-300 group-hover:opacity-100"></span>
      <div class="relative">
        <div class="flex items-center gap-2">
          <span class="w-1.5 h-1.5 rounded-full ${a.dot}"></span>
          <p class="text-[11px] font-semibold text-ink-muted uppercase tracking-wider">${e}</p>
        </div>
        <p class="text-2xl font-bold font-display text-ink mt-1.5 kpi-value">${t}</p>
        ${p}
      </div>
    </div>`}function N(e,t={}){if(!e||!e.final&&!e.draft)return`
      <div class="mt-4 p-4 rounded-xl border border-dashed border-border bg-surface-alt/40">
        <div class="flex items-center gap-2 text-ink-faint">
          <span class="grid place-items-center w-5 h-5 rounded-md bg-surface-alt text-ink-faint [&_svg]:w-3.5 [&_svg]:h-3.5">${o.sparkles}</span>
          <span class="text-sm">Summary pending</span>
        </div>
      </div>`;const n=e.final||e.draft,r=!!e.final,a=e.approved_by||"Pending review",i=e.approved_at?g(e.approved_at.slice(0,10)):"";return`
    <div class="mt-4 p-4 rounded-xl border border-brand-primary/25 bg-linear-to-br from-brand-primary/10 via-accent-violet/5 to-transparent">
      <div class="flex items-start gap-2.5">
        <span class="flex-shrink-0 grid place-items-center w-5 h-5 rounded-md bg-linear-to-br from-brand-primary to-accent-violet text-white shadow-sm [&_svg]:w-3 [&_svg]:h-3">${o.sparkles}</span>
        <div class="flex-1 min-w-0">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-brand-primary mb-1">AI Read</p>
          <p class="text-sm text-ink leading-relaxed">${n}</p>
          <p class="text-xs text-ink-faint mt-2 flex items-center gap-1">
            ${r?`<span class="text-positive inline-flex [&_svg]:w-3.5 [&_svg]:h-3.5">${o.checkCircle}</span> Reviewed by ${a}`:`<span class="text-warning inline-flex [&_svg]:w-3.5 [&_svg]:h-3.5">${o.info}</span> Draft — pending review`}
            ${i?`<span>· ${i}</span>`:""}
          </p>
        </div>
      </div>
    </div>`}function D(){return`<span class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full bg-linear-to-r from-info/15 to-accent-violet/15 text-info border border-info/25">${o.info} Sample data — preview of Meltwater integration</span>`}function F(e){const t={draft:"bg-warning/10 text-warning border-warning/25",ready:"bg-positive/10 text-positive border-positive/25"},n={draft:"bg-warning",ready:"bg-positive"};return`<span class="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-full border ${t[e]||t.draft}"><span class="w-1.5 h-1.5 rounded-full ${n[e]||n.draft}"></span>${e}</span>`}function L(e){return`<span class="inline-flex items-center px-2 py-0.5 text-xs font-bold rounded-md border ${{ANCHOR:"bg-positive/10 text-positive border-positive/25",ESCALATING:"bg-warning/10 text-warning border-warning/25",STEADY:"bg-info/10 text-info border-info/25","RED FLAG":"bg-negative/10 text-negative border-negative/25"}[e]||"border-border text-ink-muted"}">${e}</span>`}function T(e,t,n){const r=e+t+n;if(r===0)return'<div class="h-3 bg-surface-alt rounded-full"></div>';const a=(e/r*100).toFixed(1),i=(t/r*100).toFixed(1),s=(n/r*100).toFixed(1);return`
    <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <div class="w-full flex h-3 rounded-full overflow-hidden sm:flex-1 ring-1 ring-inset ring-black/5 dark:ring-white/10">
        <div class="bg-linear-to-r from-positive to-emerald-400" style="width:${a}%" title="Positive ${a}%"></div>
        <div class="bg-neutral-sent/70" style="width:${i}%" title="Neutral ${i}%"></div>
        <div class="bg-linear-to-r from-negative to-rose-400" style="width:${s}%" title="Negative ${s}%"></div>
      </div>
      <div class="flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-muted">
        <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-positive"></span>${a}%</span>
        <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-neutral-sent"></span>${i}%</span>
        <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-negative"></span>${s}%</span>
      </div>
    </div>`}function A(e,t,n=!1,r={}){const a=r.warning?`<p class="text-xs text-warning mt-1">${r.warning}</p>`:"";return`
    <label for="${e}" class="flex items-start gap-3 cursor-pointer">
      <div class="relative flex-shrink-0 mt-0.5">
        <input type="checkbox" id="${e}" class="sr-only peer" ${n?"checked":""}>
        <div class="w-9 h-5 bg-border-strong rounded-full transition-colors peer-checked:bg-brand-primary"></div>
        <div class="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4"></div>
      </div>
      <div>
        <span class="text-sm font-medium text-ink">${t}</span>
        ${a}
      </div>
    </label>`}function B(e,t={}){const n=t.variant||"primary",r=t.size||"md",a=t.disabled?"disabled":"",i=t.icon?`<span class="w-4 h-4 shrink-0 [&_svg]:w-full [&_svg]:h-full">${t.icon}</span>`:"",s=t.id?`id="${t.id}"`:"",d={primary:"bg-linear-to-r from-brand-primary to-brand-secondary text-white shadow-sm shadow-brand-primary/30 hover:brightness-105 hover:shadow-md hover:shadow-brand-primary/30 disabled:opacity-50",secondary:"bg-surface-raised text-ink border border-border-strong/70 hover:bg-surface-alt hover:border-brand-primary/40 disabled:opacity-50",danger:"bg-negative text-white shadow-sm shadow-negative/25 hover:brightness-105 disabled:opacity-50",ghost:"text-ink-muted hover:text-ink hover:bg-surface-alt disabled:opacity-50"},p={sm:"px-2.5 py-1.5 text-xs",md:"px-4 py-2 text-sm",lg:"px-6 py-2.5 text-base"};return`<button ${s} class="inline-flex items-center gap-2 font-medium rounded-lg transition-all ${d[n]} ${p[r]} ${t.class||""}" ${a}>${i}${e}</button>`}function P(e,t){return`
    <div class="flex gap-1 mb-4 overflow-x-auto scrollbar-thin" role="tablist">
      ${e.map(n=>`
        <button role="tab" data-tab="${n.id}" aria-selected="${n.id===t}"
          class="relative px-4 py-2 text-sm font-medium transition-colors rounded-t-lg border-b-2 ${n.id===t?"border-brand-primary text-brand-primary bg-linear-to-b from-brand-primary/10 to-transparent":"border-transparent text-ink-muted hover:text-ink hover:bg-surface-alt/60"}">${n.label}</button>
      `).join("")}
    </div>`}function C(e,t={}){return`
    <div class="flex flex-col items-center justify-center py-12 text-center">
      <span class="mb-3 grid place-items-center w-12 h-12 rounded-2xl bg-linear-to-br from-brand-primary/15 to-accent-violet/10 text-brand-primary ring-1 ring-brand-primary/20 [&_svg]:w-6 [&_svg]:h-6">${t.icon||o.fileText}</span>
      <p class="text-sm text-ink-muted">${e}</p>
      ${t.action?`<div class="mt-4">${t.action}</div>`:""}
    </div>`}function E(e,t,n={}){const r=t>0?e/t*100:0;return`
    <div class="w-full bg-surface-alt rounded-full h-2 overflow-hidden ring-1 ring-inset ring-black/5 dark:ring-white/10">
      <div class="${n.color||"bg-linear-to-r from-brand-primary to-accent-violet"} h-full rounded-full transition-all duration-300" style="width:${r}%"></div>
    </div>`}export{D as a,B as b,k as c,_ as d,C as e,$ as f,u as g,v as h,w as i,h as j,S as k,N as l,g as m,y as n,T as o,L as p,A as q,E as r,F as s,P as t};
