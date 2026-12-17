import{d as S,e as v,b as i,x as L,s as T}from"./index-DDSJtPDN.js";import{c as h,m as y}from"./ui-D_EHwwFb.js";const C=["headline_strip","brand_sentiment","trending_issues","geographic","conversation_volume","platform_sentiment","narrative_map","top_voices","language_sentiment","keywords","viral_posts","share_of_voice"],A=["overview","performance_over_time","campaigns","lanu_leaderboard","format_mix","top_posts","competitor_watch","data_quality"],E={lanu_leaderboard:"LANU Leaderboard",performance_over_time:"Performance Over Time",share_of_voice:"Share of Voice vs Ploom",headline_strip:"Headline Strip",brand_sentiment:"Brand Sentiment",trending_issues:"Top Trending Issues",geographic:"Geographic Distribution",conversation_volume:"Conversation Volume",platform_sentiment:"Platform Sentiment",language_sentiment:"Language Sentiment",top_voices:"Top Voices",viral_posts:"Viral Posts",narrative_map:"Narrative Map",data_quality:"Data Quality"};function N(s){return E[s]||s.replace(/_/g," ").replace(/\b\w/g,a=>a.toUpperCase())}async function M(s,a){var f;s.innerHTML='<div class="max-w-5xl mx-auto px-4 sm:px-6 py-8"><p class="animate-pulse text-ink-faint">Loading…</p></div>',await S(a);const p=await v(a,"ai_summaries").catch(()=>null),m=await v(a,"ai_tags").catch(()=>null),u=await v(a,"mentions").catch(()=>[]),_=(p==null?void 0:p.sections)||{},$=u.length>0?C:A,l=(m==null?void 0:m.tags)||[],o={positive:0,neutral:0,negative:0},d={high:0,medium:0,low:0};for(const e of l)o[e.sentiment]=(o[e.sentiment]||0)+1,d[e.confidence]=(d[e.confidence]||0)+1;const k=Object.fromEntries(u.map(e=>[e.mention_id,e])),w=[...l].sort(()=>.5-Math.random()).slice(0,20);s.innerHTML=`
    <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <a href="#/workspace/report/${a}" class="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-brand-primary transition-colors mb-4">${i.chevronRight} Back to report</a>
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div class="flex items-center gap-3">
          <span aria-hidden="true" class="h-6 w-1 rounded-full bg-linear-to-b from-accent-violet to-accent-pink"></span>
          <h1 class="text-xl font-bold font-display text-ink">Review AI Summaries</h1>
        </div>
        <button id="regen-all" class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-linear-to-r from-accent-violet to-accent-pink text-white shadow-sm shadow-accent-violet/25 hover:brightness-105 transition-all">${i.refresh} Regenerate all</button>
      </div>
      <div id="regen-progress" class="hidden mb-4"></div>

      ${l.length>0?h(`<div class="p-4 mb-6">
        <h3 class="text-sm font-semibold text-ink mb-3">Tagging Stats</h3>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm mb-4">
          <div><span class="text-ink-muted">Total tagged:</span> <span class="font-medium text-ink">${l.length}</span></div>
          <div><span class="text-positive">Positive:</span> <span class="font-medium">${o.positive}</span></div>
          <div><span class="text-ink-muted">Neutral:</span> <span class="font-medium">${o.neutral}</span></div>
          <div><span class="text-negative">Negative:</span> <span class="font-medium">${o.negative}</span></div>
        </div>
        <div class="grid grid-cols-3 gap-4 text-sm mb-4">
          <div><span class="text-ink-muted">High conf:</span> <span class="font-medium">${d.high}</span></div>
          <div><span class="text-ink-muted">Medium:</span> <span class="font-medium">${d.medium}</span></div>
          <div><span class="text-ink-muted">Low:</span> <span class="font-medium">${d.low}</span></div>
        </div>
        <details class="mt-3">
          <summary class="text-sm text-brand-primary cursor-pointer hover:underline">Spot-check: 20 random tagged rows</summary>
          <div class="mt-3 overflow-x-auto scrollbar-thin">
            <table class="w-full text-xs">
              <thead><tr class="bg-surface-alt border-b border-border">
                <th class="px-2 py-1.5 text-left text-ink-muted">Text</th>
                <th class="px-2 py-1.5 text-left text-ink-muted">Sentiment</th>
                <th class="px-2 py-1.5 text-left text-ink-muted">Emotion</th>
                <th class="px-2 py-1.5 text-left text-ink-muted">Topic</th>
                <th class="px-2 py-1.5 text-left text-ink-muted">Conf</th>
              </tr></thead>
              <tbody class="divide-y divide-border">
                ${w.map(e=>{const t=k[e.mention_id],n=e.sentiment==="positive"?"text-positive":e.sentiment==="negative"?"text-negative":"text-ink-muted";return`<tr>
                    <td class="px-2 py-1.5 max-w-[200px] truncate">${(t==null?void 0:t.text)||e.mention_id}</td>
                    <td class="px-2 py-1.5 ${n} font-medium">${e.sentiment}</td>
                    <td class="px-2 py-1.5">${e.emotion}</td>
                    <td class="px-2 py-1.5">${e.topic}</td>
                    <td class="px-2 py-1.5">${e.confidence}</td>
                  </tr>`}).join("")}
              </tbody>
            </table>
          </div>
        </details>
      </div>`):""}

      <div class="space-y-6" id="sections-list">
        ${$.map(e=>{const t=_[e],n=(t==null?void 0:t.draft)||"",c=(t==null?void 0:t.final)||"",r=!!(t!=null&&t.final);return h(`<div class="p-4" data-section="${e}">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-sm font-semibold text-ink">${N(e)}</h3>
              ${r?`<span class="text-xs text-positive flex items-center gap-1">${i.checkCircle} Approved${t.approved_by?` by ${t.approved_by}`:""}${t.approved_at?` · ${y(t.approved_at.slice(0,10))}`:""}</span>`:'<span class="text-xs text-warning">Pending review</span>'}
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p class="text-xs font-medium text-ink-muted mb-1">AI Draft</p>
                <div class="p-3 rounded-md bg-surface-alt text-sm text-ink leading-relaxed min-h-[80px]">${n||'<span class="text-ink-faint">No draft generated</span>'}</div>
              </div>
              <div>
                <p class="text-xs font-medium text-ink-muted mb-1">Final Text</p>
                <textarea data-key="${e}" class="w-full p-3 rounded-md border border-border bg-surface text-sm text-ink leading-relaxed min-h-[80px] focus:outline-none focus:ring-2 focus:ring-brand-primary resize-y">${c||n}</textarea>
              </div>
            </div>
            <div class="flex gap-2 mt-3">
              <button data-approve="${e}" ${c||n?"":"disabled"} class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${r?"bg-surface-alt text-ink border border-border hover:bg-border/50":"bg-positive text-white hover:opacity-90"} disabled:opacity-40 disabled:cursor-not-allowed">${r?`${i.checkCircle} Approved`:`${i.check} Approve`}</button>
              <button data-regen="${e}" class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-surface-alt text-ink border border-border hover:bg-border/50">${i.refresh} Regenerate</button>
            </div>
          </div>`)}).join("")}
      </div>
    </div>`;async function g(){const e=s.querySelector("#regen-progress");e.classList.remove("hidden"),e.innerHTML='<p class="text-sm text-ink-muted">Regenerating summaries…</p>';try{await T(a,t=>{e.innerHTML=`<p class="text-sm text-ink">Summaries: ${t.done}/${t.total}</p>`}),await M(s,a)}catch(t){e.innerHTML=`<p class="text-sm text-negative">${t.message}</p>`}}(f=s.querySelector("#regen-all"))==null||f.addEventListener("click",g),s.querySelectorAll("[data-regen]").forEach(e=>e.addEventListener("click",g)),s.querySelectorAll("[data-approve]").forEach(e=>{e.addEventListener("click",async()=>{var r;const t=e.dataset.approve,n=s.querySelector(`textarea[data-key="${t}"]`),c=(r=n==null?void 0:n.value)==null?void 0:r.trim();if(c){e.disabled=!0,e.textContent="Saving…";try{await L(a,t,{final:c,approved_by:"Bryan"});const x=e.closest("[data-section]").querySelector(".text-xs.text-warning, .text-xs.text-positive");x&&(x.className="text-xs text-positive flex items-center gap-1",x.innerHTML=`${i.checkCircle} Approved by Bryan · ${y(new Date().toISOString().slice(0,10))}`),e.innerHTML=`${i.checkCircle} Approved`,e.className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-surface-alt text-ink border border-border hover:bg-border/50"}catch(b){e.textContent=b.message,e.disabled=!1}}})})}export{M as renderReview};
