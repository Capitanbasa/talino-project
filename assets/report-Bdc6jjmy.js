import{d as qt,g as Xt,e as z,b as Z,c as Dt,i as Jt}from"./index-DDSJtPDN.js";import{f as Vt,a as te,d as M,c as N,k as Y,g as ft,h as G,i as Rt,j as T,l as S,e as Q,m as Ot,n as Pt,o as vt,p as Ft}from"./ui-D_EHwwFb.js";const W=800,$t=["var(--color-chart-1)","var(--color-chart-2)","var(--color-chart-3)","var(--color-chart-4)","var(--color-chart-5)","var(--color-chart-6)","var(--color-chart-7)","var(--color-chart-8)"];let ee=0;function E(n){return String(n).replace(/[&<>"]/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[s])}function et(n,s=0){if(n==null||Number.isNaN(n))return"—";if(Math.abs(n)>=1e3){const c=n/1e3;return`${c.toFixed(c>=10?0:1)}k`}return Number(n).toFixed(s)}function wt(n,s=22){const c=String(n);return c.length>s?`${c.slice(0,s-1)}…`:c}function _t(n,s,c,y,m=4){return Array.from({length:m+1},(d,_)=>{const g=c+(y-c)*_/m;return`<line x1="${n}" x2="${s}" y1="${g}" y2="${g}" stroke="currentColor" stroke-opacity="${_===m?.28:.12}" stroke-width="1" />`}).join("")}function Wt(n,s=0,c=8){return`<g transform="translate(${s},${c})">${n.map((y,m)=>`<g transform="translate(${m*96},0)">
      <rect width="8" height="8" rx="2" y="2" fill="${y.color}" />
      <text x="12" y="10" font-size="12" fill="currentColor" opacity="0.75">${E(y.label)}</text>
    </g>`).join("")}</g>`}function bt(n,{height:s=240,valueFormat:c=et,barColor:y="var(--color-brand-primary)"}={}){if(!n.length)return'<p class="text-sm text-ink-faint py-6 text-center">No data</p>';const m=Math.min(190,Math.max(96,...n.map(h=>String(h.label).length*6.4))),d=58,_=6,g=6,B=W-m-d,V=(s-_-g)/n.length,v=Math.max(1,...n.map(h=>h.value)),L=n.map((h,f)=>{const O=_+f*V,R=Math.max(10,Math.min(26,V*.56)),u=Math.max(2,h.value/v*B);return`<g>
      <title>${E(h.label)}: ${E(c(h.value))}</title>
      <text x="${m-10}" y="${O+V/2+3.5}" text-anchor="end" font-size="12" fill="currentColor" opacity="0.78">${E(wt(h.label))}</text>
      <rect x="${m}" y="${O+(V-R)/2}" width="${B}" height="${R}" rx="3" fill="currentColor" opacity="0.05" />
      <rect x="${m}" y="${O+(V-R)/2}" width="${u}" height="${R}" rx="3" fill="${h.color||y}" />
      <text x="${m+u+8}" y="${O+V/2+3.5}" font-size="12" fill="currentColor" opacity="0.65">${E(c(h.value))}</text>
    </g>`}).join("");return`<svg viewBox="0 0 ${W} ${s}" class="w-full h-auto block" preserveAspectRatio="xMidYMid meet" role="img">
    ${_t(m,W-d,_,s-g)}
    ${L}
  </svg>`}function se(n,{height:s=240,labelEvery:c=1,valueFormat:y=et,barColor:m="var(--color-brand-primary)"}={}){if(!n.length)return'<p class="text-sm text-ink-faint py-6 text-center">No data</p>';const d=44,_=10,g=12,B=34,V=W-d-_,v=s-g-B,L=Math.max(1,...n.map(u=>u.value)),h=V/n.length,f=Math.max(4,Math.min(34,h*.62)),O=n.map((u,b)=>{const w=Math.max(2,u.value/L*v),P=d+b*h+(h-f)/2,H=g+v-w,U=b%c===0;return`<g>
      <title>${E(u.label)}: ${E(y(u.value))}</title>
      <rect x="${P}" y="${H}" width="${f}" height="${w}" rx="3" fill="${u.color||m}" />
      ${U?`<text x="${P+f/2}" y="${s-12}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">${E(wt(u.label,8))}</text>`:""}
    </g>`}).join(""),R=Array.from({length:5},(u,b)=>{const w=Math.round(L*(4-b)/4),P=g+v*b/4;return`<text x="${d-8}" y="${P+3.5}" text-anchor="end" font-size="11" fill="currentColor" opacity="0.55">${E(et(w))}</text>`}).join("");return`<svg viewBox="0 0 ${W} ${s}" class="w-full h-auto block" preserveAspectRatio="xMidYMid meet" role="img">
    ${_t(d,W-_,g,g+v)}
    ${R}
    ${O}
  </svg>`}function ne(n,{height:s=260,valueFormat:c=et}={}){var u;if(!n.length)return'<p class="text-sm text-ink-faint py-6 text-center">No data</p>';const y=44,m=10,d=34,_=32,g=W-y-m,B=s-d-_,V=n.map(b=>b.segments.reduce((w,P)=>w+P.value,0)),v=Math.max(1,...V),L=g/n.length,h=Math.max(10,Math.min(56,L*.56)),f=((u=n[0])==null?void 0:u.segments)||[],O=n.map((b,w)=>{const P=y+w*L+(L-h)/2;let H=d+B;const U=b.segments.map(F=>{const I=F.value/v*B;return H-=I,`<rect x="${P}" y="${H}" width="${h}" height="${Math.max(0,I)}" fill="${F.color}" />`}).join("");return`<g>
      <title>${E(b.label)} — ${b.segments.map(F=>`${F.label}: ${c(F.value)}`).join(", ")}</title>
      ${U}
      <text x="${P+h/2}" y="${s-12}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.6">${E(wt(b.label,10))}</text>
    </g>`}).join(""),R=Array.from({length:5},(b,w)=>{const P=Math.round(v*(4-w)/4),H=d+B*w/4;return`<text x="${y-8}" y="${H+3.5}" text-anchor="end" font-size="11" fill="currentColor" opacity="0.55">${E(et(P))}</text>`}).join("");return`<div class="mb-1">${Wt(f)}</div>
  <svg viewBox="0 0 ${W} ${s}" class="w-full h-auto block" preserveAspectRatio="xMidYMid meet" role="img">
    ${_t(y,W-m,d,d+B)}
    ${R}
    ${O}
  </svg>`}function ae(n,s,{height:c=250,labelEvery:y=6,valueFormat:m=et}={}){if(!n.length||!s.length)return'<p class="text-sm text-ink-faint py-6 text-center">No data</p>';const d=44,_=12,g=34,B=34,V=W-d-_,v=c-g-B,L=Math.max(1,...s.flatMap(u=>u.values)),h=n.length>1?V/(n.length-1):0,f=s.map(u=>{const w=`M${u.values.map((U,F)=>{const I=d+F*h,ct=g+v-U/L*v;return`${I.toFixed(1)},${ct.toFixed(1)}`}).join(" L")}`,P=`${w} L${d+(n.length-1)*h},${g+v} L${d},${g+v} Z`,H=`area-grad-${++ee}`;return`<g>
      <defs>
        <linearGradient id="${H}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${u.color}" stop-opacity="0.32" />
          <stop offset="100%" stop-color="${u.color}" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path d="${P}" fill="url(#${H})" />
      <path d="${w}" fill="none" stroke="${u.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      ${u.values.map((U,F)=>{const I=d+F*h,ct=g+v-U/L*v;return`      <circle cx="${I}" cy="${ct}" r="2.8" fill="${u.color}" stroke="var(--color-surface-raised)" stroke-width="1.2"><title>${E(n[F])} — ${E(u.label)}: ${E(m(U))}</title></circle>`}).join("")}
    </g>`}).join(""),O=n.map((u,b)=>b%y!==0&&b!==n.length-1?"":`<text x="${d+b*h}" y="${c-12}" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.55">${E(wt(u,8))}</text>`).join(""),R=Array.from({length:5},(u,b)=>{const w=Math.round(L*(4-b)/4),P=g+v*b/4;return`<text x="${d-8}" y="${P+3.5}" text-anchor="end" font-size="11" fill="currentColor" opacity="0.55">${E(et(w))}</text>`}).join("");return`<div class="mb-1">${Wt(s)}</div>
  <svg viewBox="0 0 ${W} ${c}" class="w-full h-auto block" preserveAspectRatio="xMidYMid meet" role="img">
    ${_t(d,W-_,g,g+v)}
    ${R}
    ${O}
    ${f}
  </svg>`}function tt(n,{label:s,columns:c,rows:y}){const m=c.map(_=>`<th class="px-2 py-1.5 text-left font-semibold text-ink-muted whitespace-nowrap">${E(_)}</th>`).join(""),d=y.map(_=>`<tr>${_.map((g,B)=>`<td class="px-2 py-1 ${B===0?"text-ink":"text-right tabular-nums text-ink-muted"}">${E(g)}</td>`).join("")}</tr>`).join("");return`<div data-chart-block class="h-full flex flex-col">
    <div role="img" aria-label="${E(s)}" class="overflow-x-auto scrollbar-thin"><div class="min-w-[640px]">${n}</div></div>
    <div class="mt-2 no-print">
      <button type="button" data-chart-toggle class="text-xs font-medium text-brand-primary hover:underline" aria-expanded="false">View as table</button>
      <div data-chart-table class="hidden mt-2 overflow-x-auto">
        <table class="w-full text-xs border border-border rounded">
          <thead><tr class="bg-surface-alt">${m}</tr></thead>
          <tbody class="divide-y divide-border">${d}</tbody>
        </table>
      </div>
    </div>
  </div>`}function oe(n){n.dataset.chartToggleBound||(n.dataset.chartToggleBound="1",n.addEventListener("click",s=>{const c=s.target.closest("[data-chart-toggle]");if(!c)return;const y=c.closest("[data-chart-block]"),m=y==null?void 0:y.querySelector("[data-chart-table]");if(!m)return;const d=m.classList.toggle("hidden");c.textContent=d?"View as table":"Hide table",c.setAttribute("aria-expanded",d?"false":"true")}))}function St(n,s){return!Number.isFinite(s)||s===0?0:n/s}function ie(n){return n.reduce((s,c)=>s+(Number.isFinite(c)?c:0),0)}function re(n,s,c,y,m){const d=ie([n,s,c,y]);return St(d,m)*100}function le(n,s){return St(n,s)}function ce(n,s){return St(n,s)*1e3}function de(n){return n.map(s=>({...s,emv_per_post:le(s.emv_php,s.posts),emv_per_1k_reach:ce(s.emv_php,s.reach)}))}const Ct="var(--color-positive)",yt="var(--color-neutral-sent)",Mt="var(--color-negative)",pe="var(--color-info)",kt="var(--color-brand-primary)",me="var(--color-brand-secondary)";function j(n,s){var c;return((c=n==null?void 0:n.sections)==null?void 0:c[s])||null}function Nt(n,s){return!s||s===0?null:(n-s)/s*100}async function fe(n,s){var jt;n.innerHTML='<div class="flex items-center justify-center min-h-[60vh]"><p class="animate-pulse text-ink-faint">Loading report…</p></div>';const c=await qt(s),m=(await Xt()).find(a=>a.slug===c.client),[d,_,g,B,V,v,L,h,f,O,R]=await Promise.all([z(s,"kpis").catch(()=>[]),z(s,"campaign_posts").catch(()=>[]),z(s,"lanus").catch(()=>[]),z(s,"campaign_share").catch(()=>[]),z(s,"format_mix").catch(()=>[]),z(s,"ploom_mentions").catch(()=>[]),z(s,"mentions").catch(()=>[]),z(s,"ai_tags").catch(()=>null),z(s,"ai_summaries").catch(()=>null),z(s,"narratives").catch(()=>null),z(s,"data_quality").catch(()=>[])]),u=d.length>0||_.length>0,b=L.length>0,w=(h==null?void 0:h.tags)||[],P=Object.fromEntries(w.map(a=>[a.mention_id,a]));n.innerHTML=`
    <!-- Header -->
    <header class="panel-hero relative border-b border-border bg-surface-raised/90 print:bg-white print:border-b">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-7">
        <div class="flex items-center gap-3 mb-3">
          ${m!=null&&m.logo?`<img src="${Dt(m.logo)}" alt="${m.name}" class="w-10 h-10 rounded-lg ring-1 ring-border bg-surface-raised p-0.5" />`:""}
          <img src="${Dt("/assets/logos/talino-mark.svg")}" alt="TALINO" class="w-8 h-8" />
          <span class="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest rounded-full bg-brand-primary/10 text-brand-primary ring-1 ring-brand-primary/20">Client report</span>
        </div>
        <h1 class="text-3xl font-bold font-display text-ink leading-tight">${c.title}</h1>
        <p class="text-sm text-ink-muted mt-1.5">${(m==null?void 0:m.name)||c.client} · ${(()=>{const a=d.find(t=>t.period==="2026 YTD")||d[0];return a!=null&&a.start_date?`${a.period} · ${Vt(a.start_date,a.end_date)}`:Vt(c.period_start,c.period_end)})()}</p>
        ${c.is_sample?`<div class="mt-2">${te()}</div>`:""}
        
        <!-- In-page nav -->
        <nav class="flex flex-wrap items-center gap-2 mt-5 text-sm no-print" aria-label="Report sections">
          ${u?'<a href="#/report/'+s+'#parta" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-brand-primary/10 text-brand-primary ring-1 ring-brand-primary/25 hover:bg-brand-primary/20 transition-colors">Part A: Campaign</a>':""}
          ${b?'<a href="#/report/'+s+'#partb" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-accent-violet/10 text-accent-violet ring-1 ring-accent-violet/25 hover:bg-accent-violet/20 transition-colors">Part B: Listening</a>':""}
          ${Jt()?`<a href="#/workspace/report/${s}" class="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-alt transition-colors no-print">${Z.settings} Workspace</a>`:""}
        </nav>
      </div>
    </header>

    <!-- Content -->
    <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      ${u?`<div id="parta" class="scroll-mt-4">${H()}</div>`:""}
      ${b?`<div id="partb" class="scroll-mt-4">${zt()}</div>`:""}
    </div>`,u&&Qt(),b&&It(),oe(n),setTimeout(()=>{var t;window.location.hash.includes("#partb")&&((t=document.getElementById("partb"))==null||t.scrollIntoView({behavior:"smooth"}))},0),(jt=n.querySelector("#toggle-proof"))==null||jt.addEventListener("change",a=>{n.querySelectorAll(".proof-cell").forEach(t=>{t.style.display=a.target.checked?"":"none"})});function H(){const a=d.find($=>$.period==="All time"),t=d.find($=>$.period==="2026 YTD"),r=t||a,i=d.find($=>/previous|prior|2025 ytd/i.test($.period))||null;return`
      <div class="space-y-10">
        <div class="flex items-center gap-3 border-b border-border pb-3">
          <span aria-hidden="true" class="h-6 w-1 rounded-full bg-linear-to-b from-brand-primary to-accent-teal"></span>
          <h2 class="text-xl font-bold font-display text-ink">Part A — Campaign & LANU Performance</h2>
        </div>

        <!-- A1: Overview -->
        <section class="section-enter">
          ${M(1,"Overview","Key performance indicators across all campaigns")}
          ${N(`<div class="p-5">
            <div class="grid grid-cols-2 lg:grid-cols-3 gap-4">
              ${Y("EMV",ft(r==null?void 0:r.emv_php),i?Nt(t==null?void 0:t.emv_php,(a==null?void 0:a.emv_php)-(t==null?void 0:t.emv_php)):null)}
              ${Y("Reach",G(r==null?void 0:r.reach),i?Nt(t==null?void 0:t.reach,(a==null?void 0:a.reach)-(t==null?void 0:t.reach)):null)}
              ${Y("Views",G(r==null?void 0:r.views),i?Nt(t==null?void 0:t.views,(a==null?void 0:a.views)-(t==null?void 0:t.views)):null)}
              ${Y("Engagement Rate",Rt(r?re(r.likes,r.comments,r.shares,r.saves,r.reach):0),null)}
              ${Y("Posts",T(r==null?void 0:r.posts),null)}
              ${Y("Active LANUs",T(r==null?void 0:r.lanus),null)}
            </div>
          </div>`)}
          ${S(j(f,"overview"))}
        </section>

        <!-- A2: Performance Over Time -->
        <section class="section-enter">
          ${M(2,"Performance Over Time","Weekly posts and reach")}
          ${N(`<div class="p-5">${Q("Needs the full post export — the PDF only has totals, not daily data",{icon:Z.barChart})}</div>`)}
          ${S(j(f,"performance_over_time"))}
        </section>

        <!-- A3: Campaigns -->
        <section class="section-enter">
          ${M(3,"Campaigns","Share of posts per campaign")}
          ${N(`<div class="p-5">
            ${U()}
          </div>`)}
          ${S(j(f,"campaigns"))}
        </section>

        <!-- A4: LANU Leaderboard -->
        <section class="section-enter">
          ${M(4,"LANU Leaderboard","Top influencers by EMV with efficiency metrics")}
          ${N(`<div class="p-5">
            ${F()}
          </div>`)}
          ${S(j(f,"lanu_leaderboard"))}
        </section>

        <!-- A5: Content Format Mix -->
        <section class="section-enter">
          ${M(5,"Content Format Mix","Posts by platform and format (approximate)",{badge:"Approximate values"})}
          ${N(`<div class="p-5">
            <div class="w-full"><div id="chart-format-mix"></div></div>
          </div>`)}
          ${S(j(f,"format_mix"))}
        </section>

        <!-- A6: Top Posts -->
        <section class="section-enter">
          ${M(6,"Top Posts","Highest-EMV posts across all campaigns")}
          ${N(`<div class="p-5">
            <label class="flex items-center gap-2 text-xs text-ink-muted mb-3 no-print cursor-pointer">
              <input type="checkbox" id="toggle-proof" class="rounded border-border" />
              Show internal links
            </label>
            ${I()}
          </div>`)}
          ${S(j(f,"top_posts"))}
        </section>

        <!-- A7: Competitor Watch -->
        <section class="section-enter">
          ${M(7,"Competitor Watch: Ploom","Ploom PH social activity from monitoring data")}
          ${N(`<div class="p-5">
            ${ct()}
          </div>`)}
          ${S(j(f,"competitor_watch"))}
        </section>

        <!-- A8: Data Quality -->
        <section class="section-enter">
          ${M(8,"Data Quality","Known issues and flags in this dataset")}
          ${N(`<div class="p-5">
            ${Ht()}
          </div>`)}
          ${S(j(f,"data_quality"))}
        </section>
      </div>`}function U(){var r;if(!B.length)return Q("No campaign data");const a=((r=d.find(i=>i.period==="All time"))==null?void 0:r.posts)||5873,t=Math.max(...B.map(i=>i.share_pct));return`
      <div class="overflow-x-auto scrollbar-thin">
        <table class="w-full text-sm">
          <thead><tr class="border-b border-border">
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">Campaign</th>
            <th class="px-3 py-2 text-right text-xs font-semibold text-ink-muted">Share</th>
            <th class="px-3 py-2 text-right text-xs font-semibold text-ink-muted">Est. Posts</th>
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted w-40">Distribution</th>
          </tr></thead>
          <tbody class="divide-y divide-border">
            ${B.map(i=>`<tr class="hover:bg-surface-alt/50">
              <td class="px-3 py-2 font-medium text-ink">${i.campaign}</td>
              <td class="px-3 py-2 text-right tabular-nums">${Rt(i.share_pct)}</td>
              <td class="px-3 py-2 text-right tabular-nums text-ink-muted">${Math.round(a*i.share_pct/100).toLocaleString()}</td>
              <td class="px-3 py-2"><div class="w-full bg-surface-alt rounded-full h-2"><div class="bg-brand-primary h-2 rounded-full" style="width:${(i.share_pct/t*100).toFixed(1)}%"></div></div></td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>`}function F(){return g.length?`
      <div class="overflow-x-auto scrollbar-thin">
        <table class="w-full text-sm">
          <thead><tr class="border-b border-border">
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">#</th>
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">Name</th>
            <th class="px-3 py-2 text-right text-xs font-semibold text-ink-muted">Posts</th>
            <th class="px-3 py-2 text-right text-xs font-semibold text-ink-muted">EMV</th>
            <th class="px-3 py-2 text-right text-xs font-semibold text-ink-muted">Reach</th>
            <th class="px-3 py-2 text-right text-xs font-semibold text-ink-muted">EMV/Post</th>
            <th class="px-3 py-2 text-right text-xs font-semibold text-ink-muted">EMV/1K Reach</th>
          </tr></thead>
          <tbody class="divide-y divide-border">
            ${de(g).map(t=>`<tr class="hover:bg-surface-alt/50">
              <td class="px-3 py-2 text-ink-muted">${t.rank}</td>
              <td class="px-3 py-2 font-medium text-ink">${t.name}</td>
              <td class="px-3 py-2 text-right tabular-nums">${t.posts}</td>
              <td class="px-3 py-2 text-right tabular-nums">${ft(t.emv_php)}</td>
              <td class="px-3 py-2 text-right tabular-nums">${G(t.reach)}</td>
              <td class="px-3 py-2 text-right tabular-nums text-brand-primary font-medium">${ft(t.emv_per_post)}</td>
              <td class="px-3 py-2 text-right tabular-nums text-brand-primary font-medium">${ft(t.emv_per_1k_reach,{decimals:0})}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>`:Q("No LANU data")}function I(){if(!_.length)return Q("No post data");const a=new Set;return(R||[]).filter(t=>t.type==="copied_metrics").forEach(t=>(t.affected_rows||t.affected_posts||[]).forEach(r=>a.add(r))),`
      <div class="overflow-x-auto scrollbar-thin">
        <table class="w-full text-sm">
          <thead><tr class="border-b border-border">
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">#</th>
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">Name</th>
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">Campaign</th>
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">Format</th>
            <th class="px-3 py-2 text-right text-xs font-semibold text-ink-muted">Reach</th>
            <th class="px-3 py-2 text-right text-xs font-semibold text-ink-muted">EMV</th>
            <th class="px-3 py-2 text-center text-xs font-semibold text-ink-muted">Link</th>
            <th class="px-3 py-2 text-center text-xs font-semibold text-ink-muted proof-cell" style="display:none">Proof</th>
          </tr></thead>
          <tbody class="divide-y divide-border">
            ${_.map((t,r)=>{const i=a.has(t.post_id);return`<tr class="hover:bg-surface-alt/50 ${i?"bg-warning/5":""}">
                <td class="px-3 py-2 text-ink-muted">${r+1}</td>
                <td class="px-3 py-2 font-medium text-ink">
                  ${t.name}
                  ${i?`<span class="ml-1 text-warning" title="Copied metrics — see Data Quality">${Z.alertTriangle}</span>`:""}
                </td>
                <td class="px-3 py-2 text-ink-muted text-xs">${t.campaign||"—"}</td>
                <td class="px-3 py-2 text-xs">${t.platform?`${t.platform} · ${t.format}`:"—"}</td>
                <td class="px-3 py-2 text-right tabular-nums">${G(t.reach)}</td>
                <td class="px-3 py-2 text-right tabular-nums">${ft(t.emv_php)}</td>
                <td class="px-3 py-2 text-center">${t.post_url?`<a href="${t.post_url}" target="_blank" rel="noopener" class="text-brand-primary hover:text-brand-secondary">${Z.externalLink}</a>`:"—"}</td>
                <td class="px-3 py-2 text-center proof-cell" style="display:none">${t.proof_url?`<a href="${t.proof_url}" target="_blank" rel="noopener" class="text-ink-faint hover:text-ink">${Z.externalLink}</a>`:"—"}</td>
              </tr>`}).join("")}
          </tbody>
        </table>
      </div>`}function ct(){if(!v.length)return Q("No Ploom monitoring data");const a={},t={};v.forEach(l=>{a[l.platform]=(a[l.platform]||0)+1,t[l.post_type]=(t[l.post_type]||0)+1});const r=v.filter(l=>l.platform==="Facebook"),i=v.filter(l=>l.platform==="Instagram"),$=r.filter(l=>i.some(C=>C.date===l.date&&C.caption_excerpt&&l.caption_excerpt&&C.caption_excerpt.slice(0,30)===l.caption_excerpt.slice(0,30))).length;return`
      <div class="space-y-4">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div class="p-3 bg-surface-alt rounded-lg"><span class="text-ink-muted text-xs">Total posts</span><p class="font-bold font-display text-ink">${v.length}</p></div>
          ${Object.entries(a).map(([l,C])=>`<div class="p-3 bg-surface-alt rounded-lg"><span class="text-ink-muted text-xs">${l}</span><p class="font-bold font-display text-ink">${C}</p></div>`).join("")}
        </div>
        <p class="text-sm text-ink-muted">${$} posts appear on both Instagram and Facebook (content mirroring). Post types: ${Object.entries(t).map(([l,C])=>`${l} (${C})`).join(", ")}.</p>
        <p class="text-xs text-ink-faint">Showing first ${v.length} of 1,923 total Ploom mentions from monitoring.</p>
        <details>
          <summary class="text-sm text-brand-primary cursor-pointer hover:underline">Recent posts</summary>
          <div class="mt-3 space-y-2">
            ${v.slice(0,10).map(l=>`
              <div class="p-3 bg-surface-alt rounded-lg text-sm">
                <div class="flex items-center gap-2 text-xs text-ink-muted mb-1">
                  <span>${Ot(l.date)}</span> · <span>${l.profile}</span> · <span>${l.platform} ${l.post_type}</span>
                </div>
                ${l.caption_excerpt?`<p class="text-ink text-sm">${l.caption_excerpt}</p>`:'<p class="text-ink-faint text-xs italic">No caption (Story)</p>'}
                ${l.post_url?`<a href="${l.post_url}" target="_blank" rel="noopener" class="text-xs text-brand-primary hover:underline mt-1 inline-flex items-center gap-1">${Z.externalLink} View</a>`:""}
              </div>
            `).join("")}
          </div>
        </details>
      </div>`}function Ht(){return!R||R.length===0?`<div class="flex items-center gap-2 text-positive"><span>${Z.checkCircle}</span><span class="text-sm">No data quality issues found</span></div>`:`<div class="space-y-3">
      ${R.map(a=>{var r;const t={error:"text-negative",warning:"text-warning",info:"text-info"};return`<div class="flex items-start gap-3 p-3 rounded-lg bg-surface-alt">
          <span class="${t[a.severity]||t.info} flex-shrink-0 mt-0.5">${Z.alertTriangle}</span>
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="text-xs font-mono px-1.5 py-0.5 rounded bg-surface text-ink-muted">${a.type}</span>
            </div>
            <p class="text-sm text-ink">${a.message}</p>
            ${(r=a.affected_rows||a.affected_posts)!=null&&r.length?`<p class="text-xs text-ink-faint mt-1">Rows: ${(a.affected_rows||a.affected_posts).join(", ")}</p>`:""}
          </div>
        </div>`}).join("")}
    </div>`}function zt(){var At,Tt;const t=L.filter(o=>o.brand==="ZYN"),r=L.filter(o=>o.brand==="Ploom"),i=w.filter(o=>t.find(x=>x.mention_id===o.mention_id)),$=w.filter(o=>r.find(x=>x.mention_id===o.mention_id)),l={positive:0,neutral:0,negative:0},C={},K={};for(const o of i)l[o.sentiment]++,C[o.emotion]=(C[o.emotion]||0)+1,K[o.topic]=(K[o.topic]||0)+1;const J=i.length||1,dt=(l.positive/J*100).toFixed(1),st=(l.negative/J*100).toFixed(1),pt=(parseFloat(dt)-parseFloat(st)).toFixed(1),nt={};t.forEach(o=>{nt[o.platform]=(nt[o.platform]||0)+1});const k=Object.entries(nt).sort((o,x)=>x[1]-o[1]),at={};t.forEach(o=>{const x=new Date(o.date),q=new Date(x);q.setDate(x.getDate()-x.getDay());const Bt=q.toISOString().slice(0,10);at[Bt]=(at[Bt]||0)+1});const gt=Object.entries(at).sort((o,x)=>o[0].localeCompare(x[0])).reduce((o,x)=>x[1]>o[1]?x:o,["",0]),mt=((At=Object.entries(C).sort((o,x)=>x[1]-o[1])[0])==null?void 0:At[0])||"neutral",ot={};t.forEach(o=>{o.city&&(ot[o.city]=(ot[o.city]||0)+1)});const it=t.filter(o=>o.city).length,xt={};t.forEach(o=>{xt[o.language]=(xt[o.language]||0)+1});const ut={};t.forEach(o=>{ut[o.platform]||(ut[o.platform]={positive:0,neutral:0,negative:0});const x=P[o.mention_id];x&&ut[o.platform][x.sentiment]++});const e={};t.forEach(o=>{e[o.language]||(e[o.language]={positive:0,neutral:0,negative:0,total:0}),e[o.language].total++;const x=P[o.mention_id];x&&e[o.language][x.sentiment]++});const p={};t.forEach(o=>{(o.text.match(/#\w+/g)||[]).forEach(q=>{p[q.toLowerCase()]=(p[q.toLowerCase()]||0)+1})});const D=["#bawal","#underagevaping","#healthrisk","#regulatenow","#protecttheyouth","#nicotineaddiction"],A={};t.filter(o=>!o.is_lanu).forEach(o=>{A[o.author]||(A[o.author]={author:o.author,platform:o.platform,reach:0,engagement:0,count:0,sentiments:[]});const x=A[o.author];x.reach=Math.max(x.reach,o.reach||0),x.engagement=Math.max(x.engagement,o.engagement||0),x.count++;const q=P[o.mention_id];q&&x.sentiments.push(q.sentiment)});const rt=Object.values(A).sort((o,x)=>x.reach+x.engagement-(o.reach+o.engagement)).slice(0,10),ht=[...t].sort((o,x)=>(x.reach||0)-(o.reach||0)).slice(0,5),lt={positive:0,neutral:0,negative:0};$.forEach(o=>{lt[o.sentiment]++});const Lt=$.length||1;return`
      <div class="space-y-10">
        <div class="flex items-center gap-3 border-b border-border pb-3">
          <span aria-hidden="true" class="h-6 w-1 rounded-full bg-linear-to-b from-accent-violet to-accent-pink"></span>
          <h2 class="text-xl font-bold font-display text-ink">Part B — Social Listening</h2>
        </div>

        <!-- B1: Headline Strip -->
        <section class="section-enter" id="section-b1">
          
          ${M(1,"Headline Strip","Key listening metrics at a glance")}
          ${N(`<div class="p-5">
            <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
              ${Y("Conversation Volume",T(t.length))}
              ${Y("Net Sentiment",`+${pt}`,null)}
              ${Y("Dominant Emotion",mt)}
              ${Y("Peak Week",Pt(gt[0]),null)}
              ${Y("Top Platform",`${((Tt=k[0])==null?void 0:Tt[0])||"—"}`,null)}
            </div>
            <div class="mt-3 text-xs text-ink-faint">
              Sentiment split: ${dt}% positive · ${(l.neutral/J*100).toFixed(1)}% neutral · ${st}% negative.
              ${k[0]?`${k[0][0]} ${(k[0][1]/t.length*100).toFixed(1)}%`:""}${k[1]?`, ${k[1][0]} ${(k[1][1]/t.length*100).toFixed(1)}%`:""}${k[2]?`, ${k[2][0]} ${(k[2][1]/t.length*100).toFixed(1)}%`:""}.
            </div>
          </div>`)}
          ${S(j(f,"headline_strip"))}
        </section>

        <!-- B2: Brand Sentiment -->
        <section class="section-enter" id="section-b2">
          
          ${M(2,"Brand Sentiment","Positive / neutral / negative split and emotion mix")}
          ${N(`<div class="p-5 space-y-4">
            <div>
              <p class="text-sm font-medium text-ink mb-2">Sentiment</p>
              ${vt(l.positive,l.neutral,l.negative)}
              <p class="text-sm text-ink mt-2">Net score: <span class="font-bold font-display text-lg ${parseFloat(pt)>=0?"text-positive":"text-negative"}">+${pt}</span></p>
            </div>
            <div>
              <p class="text-sm font-medium text-ink mb-2">Emotion Mix</p>
              <div class="w-full"><div id="chart-emotions"></div></div>
            </div>
          </div>`)}
          ${S(j(f,"brand_sentiment"))}
        </section>

        <!-- B3: Trending Issues -->
        <section class="section-enter" id="section-b3">
          
          ${M(3,"Top Trending Issues","Topics ranked by volume, colored by dominant sentiment")}
          ${N(`<div class="p-5">
            <div class="w-full"><div id="chart-topics"></div></div>
          </div>`)}
          ${S(j(f,"trending_issues"))}
        </section>

        <!-- B4: Geographic -->
        <section class="section-enter" id="section-b4">
          
          ${M(4,"Geographic Distribution",`Volume by city (${it} of ${t.length} mentions geo-tagged)`)}
          ${N(`<div class="p-5">
            <div class="w-full"><div id="chart-geo"></div></div>
          </div>`)}
          ${S(j(f,"geographic"))}
        </section>

        <!-- B5: Conversation Volume -->
        <section class="section-enter" id="section-b5">
          
          ${M(5,"Conversation Volume","Weekly mention volume with campaign events")}
          ${N(`<div class="p-5">
            <div class="w-full"><div id="chart-weekly"></div></div>
          </div>`)}
          ${S(j(f,"conversation_volume"))}
        </section>

        <!-- B6: Platform Sentiment -->
        <section class="section-enter" id="section-b6">
          
          ${M(6,"Sentiment by Platform","How each platform shapes the sentiment story")}
          ${N(`<div class="p-5">
            <div class="w-full"><div id="chart-plat-sent"></div></div>
          </div>`)}
          ${S(j(f,"platform_sentiment"))}
        </section>

        <!-- B7: Narrative Map -->
        <section class="section-enter" id="section-b7">
          
          ${M(7,"Narrative Map","Brand-positive vs risk/pressure narratives")}
          ${N(`<div class="p-5">
            ${Yt()}
          </div>`)}
          ${S(j(f,"narrative_map"))}
        </section>

        <!-- B8: Top Voices -->
        <section class="section-enter" id="section-b8">
          
          ${M(8,"Top Voices","Highest-impact organic (non-LANU) accounts")}
          ${N(`<div class="p-5">
            ${Ut(rt)}
          </div>`)}
          ${S(j(f,"top_voices"))}
        </section>

        <!-- B9: Language Sentiment -->
        <section class="section-enter" id="section-b9">
          
          ${M(9,"Sentiment by Language","How sentiment varies across languages")}
          ${N(`<div class="p-5">
            ${Kt(e)}
          </div>`)}
          ${S(j(f,"language_sentiment"))}
        </section>

        <!-- B10: Keywords -->
        <section class="section-enter" id="section-b10">
          
          ${M(10,"Popular Keywords","Weighted hashtags and keywords")}
          ${N(`<div class="p-5">
            ${Zt(p,D)}
          </div>`)}
          ${S(j(f,"keywords"))}
        </section>

        <!-- B11: Viral Posts -->
        <section class="section-enter" id="section-b11">
          
          ${M(11,"Top 5 Viral Posts","Highest-reach organic mentions")}
          ${N(`<div class="p-5">
            ${Gt(ht)}
          </div>`)}
          ${S(j(f,"viral_posts"))}
        </section>

        <!-- B12: Share of Voice -->
        <section class="section-enter" id="section-b12">
          
          ${M(12,"Share of Voice vs Ploom","ZYN vs Ploom conversation comparison")}
          ${N(`<div class="p-5">
            <div class="grid grid-cols-2 gap-6">
              <div>
                <h4 class="text-sm font-semibold text-ink mb-2">ZYN</h4>
                <p class="text-2xl font-bold font-display text-brand-primary">${T(t.length)}</p>
                <p class="text-xs text-ink-muted">mentions</p>
                ${vt(l.positive,l.neutral,l.negative)}
                <p class="text-xs text-ink-muted mt-1">Net: +${pt}</p>
              </div>
              <div>
                <h4 class="text-sm font-semibold text-ink mb-2">Ploom</h4>
                <p class="text-2xl font-bold font-display text-brand-secondary">${T(r.length)}</p>
                <p class="text-xs text-ink-muted">mentions</p>
                ${vt(lt.positive,lt.neutral,lt.negative)}
                <p class="text-xs text-ink-muted mt-1">Net: +${(lt.positive/Lt*100-lt.negative/Lt*100).toFixed(1)}</p>
              </div>
            </div>
            <div class="mt-4">
              <div class="w-full"><div id="chart-sov"></div></div>
            </div>
          </div>`)}
          ${S(j(f,"share_of_voice"))}
        </section>
      </div>`}function Yt(){if(!O)return Q("Run AI to generate narratives");const a=O.positive||[],t=O.risk||[],r={};return w.filter(i=>L.find($=>$.mention_id===i.mention_id&&$.brand==="ZYN")).forEach(i=>{r[i.topic]=(r[i.topic]||0)+1}),`
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 class="text-sm font-semibold text-positive mb-3 flex items-center gap-1">${Z.trendingUp} Brand-Positive</h4>
          <div class="space-y-3">
            ${a.map(i=>`
              <div class="p-3 rounded-lg border border-positive/20 bg-positive/5">
                <div class="flex items-center justify-between mb-1">
                  <h5 class="text-sm font-semibold text-ink">${i.title}</h5>
                  ${Ft(i.status)}
                </div>
                <p class="text-xs text-ink-muted mb-1">${i.description}</p>
                <div class="flex items-center gap-2 text-xs text-ink-faint">
                  <span>${i.topic}</span>
                  <span>·</span>
                  <span>${T(r[i.topic]||0)} mentions</span>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
        <div>
          <h4 class="text-sm font-semibold text-negative mb-3 flex items-center gap-1">${Z.trendingDown} Risk / Pressure</h4>
          <div class="space-y-3">
            ${t.map(i=>`
              <div class="p-3 rounded-lg border border-negative/20 bg-negative/5">
                <div class="flex items-center justify-between mb-1">
                  <h5 class="text-sm font-semibold text-ink">${i.title}</h5>
                  ${Ft(i.status)}
                </div>
                <p class="text-xs text-ink-muted mb-1">${i.description}</p>
                <div class="flex items-center gap-2 text-xs text-ink-faint">
                  <span>${i.topic}</span>
                  <span>·</span>
                  <span>${T(r[i.topic]||0)} mentions</span>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>`}function Ut(a){return a.length?`
      <div class="overflow-x-auto scrollbar-thin">
        <table class="w-full text-sm">
          <thead><tr class="border-b border-border">
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">#</th>
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">Handle</th>
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">Platform</th>
            <th class="px-3 py-2 text-right text-xs font-semibold text-ink-muted">Top Reach</th>
            <th class="px-3 py-2 text-right text-xs font-semibold text-ink-muted">Top Engagement</th>
            <th class="px-3 py-2 text-left text-xs font-semibold text-ink-muted">Lean</th>
          </tr></thead>
          <tbody class="divide-y divide-border">
            ${a.map((t,r)=>{const i=t.sentiments.filter(K=>K==="positive").length,$=t.sentiments.filter(K=>K==="negative").length,l=i>$?"Positive":$>i?"Negative":"Neutral",C=l==="Positive"?"text-positive":l==="Negative"?"text-negative":"text-ink-muted";return`<tr class="hover:bg-surface-alt/50">
                <td class="px-3 py-2 text-ink-muted">${r+1}</td>
                <td class="px-3 py-2 font-medium text-ink">${t.author}</td>
                <td class="px-3 py-2 text-ink-muted">${t.platform}</td>
                <td class="px-3 py-2 text-right tabular-nums">${G(t.reach)}</td>
                <td class="px-3 py-2 text-right tabular-nums">${G(t.engagement)}</td>
                <td class="px-3 py-2 ${C} font-medium">${l}</td>
              </tr>`}).join("")}
          </tbody>
        </table>
      </div>`:Q("No voice data")}function Kt(a){return`
      <div class="space-y-3">
        ${Object.entries(a).sort((r,i)=>i[1].total-r[1].total).map(([r,i])=>(i.total,`<div class="flex items-center gap-4">
            <span class="w-20 text-sm font-medium text-ink">${r}</span>
            <div class="flex-1">${vt(i.positive,i.neutral,i.negative)}</div>
            <span class="text-xs text-ink-muted tabular-nums w-16 text-right">${T(i.total)}</span>
          </div>`)).join("")}
      </div>`}function Zt(a,t){const r=Object.entries(a).sort(($,l)=>l[1]-$[1]).slice(0,30);if(!r.length)return Q("No keywords found");const i=r[0][1];return`
      <div class="flex flex-wrap gap-2">
        ${r.map(([$,l])=>{const C=Math.max(.75,Math.min(2,l/i*2));return`<span class="inline-block px-2 py-1 rounded-md ${t.includes($.toLowerCase())?"bg-negative/10 text-negative border border-negative/20":"bg-surface-alt text-ink"}" style="font-size:${C}rem" title="${l} mentions">${$} <span class="text-xs text-ink-faint">${l}</span></span>`}).join("")}
      </div>`}function Gt(a){return a.length?`
      <div class="space-y-3">
        ${a.map((t,r)=>{const i=P[t.mention_id],$=(i==null?void 0:i.sentiment)==="positive"?"bg-positive/10 text-positive":(i==null?void 0:i.sentiment)==="negative"?"bg-negative/10 text-negative":"bg-surface-alt text-ink-muted";return`
            <div class="p-4 rounded-lg border border-border bg-surface-alt/30">
              <div class="flex items-center gap-2 mb-2">
                <span class="text-xs font-bold text-ink-muted">#${r+1}</span>
                <span class="text-xs px-1.5 py-0.5 rounded ${$} font-medium">${(i==null?void 0:i.sentiment)||"untagged"}</span>
                <span class="text-xs text-ink-faint">${t.platform}</span>
                <span class="text-xs text-ink-faint">· ${Ot(t.date)}</span>
              </div>
              <p class="text-sm text-ink mb-2">${t.text}</p>
              <div class="flex items-center gap-4 text-xs text-ink-muted">
                <span class="font-medium">${t.author}</span>
                <span>Reach: <strong class="text-ink">${G(t.reach)}</strong></span>
                <span>Engagement: <strong class="text-ink">${G(t.engagement)}</strong></span>
                ${t.views?`<span>Views: <strong class="text-ink">${G(t.views)}</strong></span>`:""}
              </div>
            </div>`}).join("")}
      </div>`:Q("No viral posts")}function X(a,t){const r=document.getElementById(a);r&&(r.innerHTML=t)}function Qt(){if(!V.length)return;const a=V.map((t,r)=>({label:`${t.platform} · ${t.format}`,value:t.posts_approx,color:$t[r%$t.length]}));X("chart-format-mix",tt(bt(a,{height:300,barColor:kt}),{label:"Posts by platform and format",columns:["Platform · Format","Posts (approx.)"],rows:a.map(t=>[t.label,T(t.value)])}))}function It(){const a=L.filter(e=>e.brand==="ZYN"),t=w.filter(e=>a.find(p=>p.mention_id===e.mention_id)),r={joy:Ct,excitement:"var(--color-accent-amber)",trust:pe,surprise:"var(--color-accent-violet)",neutral:yt,sadness:"var(--color-accent-sky)",anger:Mt,disgust:"var(--color-accent-pink)",fear:"var(--color-accent-violet)"},i={};t.forEach(e=>{i[e.emotion]=(i[e.emotion]||0)+1});const $=Object.entries(i).sort((e,p)=>p[1]-e[1]).map(([e,p])=>({label:e,value:p,color:r[e]||yt}));X("chart-emotions",tt(bt($,{height:220}),{label:"Mentions by emotion",columns:["Emotion","Mentions"],rows:$.map(e=>[e.label,T(e.value)])}));const l={},C={};t.forEach(e=>{l[e.topic]=(l[e.topic]||0)+1,C[e.topic]||(C[e.topic]={positive:0,neutral:0,negative:0}),C[e.topic][e.sentiment]++});const K=Object.entries(l).sort((e,p)=>p[1]-e[1]).map(([e,p])=>{const D=C[e],A=D.positive+D.neutral+D.negative||1,rt=D.positive/A>.5?Ct:D.negative/A>.4?Mt:yt;return{label:e,value:p,color:rt}});X("chart-topics",tt(bt(K,{height:260}),{label:"Mentions by topic",columns:["Topic","Mentions"],rows:K.map(e=>[e.label,T(e.value)])}));const J={};a.forEach(e=>{e.city&&(J[e.city]=(J[e.city]||0)+1)});const dt=Object.entries(J).sort((e,p)=>p[1]-e[1]).slice(0,12).map(([e,p],D)=>({label:e,value:p,color:$t[D%$t.length]}));X("chart-geo",tt(bt(dt,{height:300,barColor:kt}),{label:"Mentions by city",columns:["City","Mentions"],rows:dt.map(e=>[e.label,T(e.value)])}));const st={};a.forEach(e=>{const p=new Date(e.date),D=new Date(p);D.setDate(p.getDate()-p.getDay());const A=D.toISOString().slice(0,10);st[A]=(st[A]||0)+1});const nt=Object.entries(st).sort((e,p)=>e[0].localeCompare(p[0])).map(([e,p])=>({label:Pt(e),value:p}));X("chart-weekly",tt(se(nt,{height:250,labelEvery:4,barColor:kt}),{label:"Weekly mention volume",columns:["Week","Mentions"],rows:nt.map(e=>[e.label,T(e.value)])}));const k={};a.forEach(e=>{k[e.platform]||(k[e.platform]={positive:0,neutral:0,negative:0});const p=P[e.mention_id];p&&k[e.platform][p.sentiment]++});const at=Object.keys(k).sort((e,p)=>{const D=A=>k[A].positive+k[A].neutral+k[A].negative;return D(p)-D(e)}),Et=at.map(e=>({label:e,segments:[{label:"Positive",value:k[e].positive,color:Ct},{label:"Neutral",value:k[e].neutral,color:yt},{label:"Negative",value:k[e].negative,color:Mt}]}));X("chart-plat-sent",tt(ne(Et,{height:250}),{label:"Sentiment split by platform",columns:["Platform","Positive","Neutral","Negative"],rows:at.map(e=>[e,T(k[e].positive),T(k[e].neutral),T(k[e].negative)])}));const gt=e=>{const p={};return e.forEach(D=>{const A=new Date(D.date),rt=new Date(A);rt.setDate(A.getDate()-A.getDay());const ht=rt.toISOString().slice(0,10);p[ht]=(p[ht]||0)+1}),p},mt=gt(a),ot=gt(L.filter(e=>e.brand==="Ploom")),it=[...new Set([...Object.keys(mt),...Object.keys(ot)])].sort(),xt=it.map(e=>Pt(e)),ut=[{label:"ZYN",values:it.map(e=>mt[e]||0),color:kt},{label:"Ploom",values:it.map(e=>ot[e]||0),color:me}];X("chart-sov",tt(ae(xt,ut,{height:250,labelEvery:6}),{label:"Weekly share of voice: ZYN vs Ploom",columns:["Week","ZYN","Ploom"],rows:it.map((e,p)=>[xt[p],T(mt[e]||0),T(ot[e]||0)])}))}}export{fe as renderReport};
