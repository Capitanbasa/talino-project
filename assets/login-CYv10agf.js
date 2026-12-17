import{b as n,c,y as u,z as p}from"./index-DDSJtPDN.js";function m(e){e.className="min-h-screen",e.innerHTML=`
    <div class="login-page relative min-h-screen overflow-hidden px-5 py-8 sm:grid sm:place-items-center">
      <div class="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div class="absolute -left-28 -top-28 h-80 w-80 rounded-full bg-brand-primary/20 blur-3xl"></div>
        <div class="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-accent-violet/15 blur-3xl"></div>
      </div>

      <section class="relative z-10 w-full max-w-md rounded-3xl border border-border/80 bg-surface-raised/95 p-6 shadow-2xl shadow-black/10 backdrop-blur-xl sm:p-8" aria-labelledby="login-title">
        <div class="mb-8 flex items-center gap-3">
          <span class="grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-brand-primary/25 to-accent-violet/20 ring-1 ring-border">
            <img src="${c("/assets/logos/talino-mark.svg")}" alt="" class="h-9 w-9 rounded-xl" />
          </span>
          <div>
            <p class="font-display text-lg font-bold text-gradient leading-tight">TALINO</p>
            <p class="text-xs uppercase tracking-[0.18em] text-ink-faint">Client Insights</p>
          </div>
        </div>

        <h1 id="login-title" class="font-display text-2xl font-bold text-ink sm:text-3xl">Welcome back</h1>
        <p class="mt-2 text-sm text-ink-muted">Sign in to access your reports and workspace.</p>

        <form id="login-form" class="mt-7 space-y-5" novalidate>
          <div>
            <label for="login-username" class="mb-2 block text-sm font-semibold text-ink">Username</label>
            <input id="login-username" name="username" type="text" autocomplete="username" required
              class="h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm text-ink outline-none transition placeholder:text-ink-faint focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10"
              placeholder="Enter your username" />
          </div>

          <div>
            <div class="mb-2 flex items-center justify-between">
              <label for="login-password" class="text-sm font-semibold text-ink">Password</label>
            </div>
            <div class="relative">
              <input id="login-password" name="password" type="password" autocomplete="current-password" required
                class="h-12 w-full rounded-xl border border-border bg-surface px-4 pr-12 text-sm text-ink outline-none transition placeholder:text-ink-faint focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10"
                placeholder="Enter your password" />
              <button id="toggle-password" type="button"
                class="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-ink-faint transition hover:bg-surface-alt hover:text-ink"
                aria-label="Show password">
                ${n.eye}
              </button>
            </div>
          </div>

          <p id="login-error" class="hidden rounded-xl border border-negative/20 bg-negative/10 px-4 py-3 text-sm text-negative" role="alert"></p>

          <button type="submit"
            class="h-12 w-full rounded-xl bg-linear-to-r from-brand-primary to-accent-teal px-5 text-sm font-bold text-[#042a2c] shadow-lg shadow-brand-primary/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-primary/25 disabled:cursor-not-allowed disabled:opacity-60">
            Sign in
          </button>
        </form>
      </section>
    </div>
  `;const l=e.querySelector("#login-form"),o=e.querySelector("#login-username"),t=e.querySelector("#login-password"),r=e.querySelector("#login-error"),a=e.querySelector("#toggle-password");return a.addEventListener("click",()=>{const s=t.type==="password";t.type=s?"text":"password",a.innerHTML=s?n.eyeOff:n.eye,a.setAttribute("aria-label",s?"Hide password":"Show password")}),l.addEventListener("submit",async s=>{if(s.preventDefault(),!o.value.trim()||!t.value){r.textContent="Enter both your username and password.",r.classList.remove("hidden");return}const i=l.querySelector('[type="submit"]');i.disabled=!0;try{await u(o.value,t.value),r.classList.add("hidden"),p("/")}catch(d){r.textContent=d.message,r.classList.remove("hidden"),t.select()}finally{i.disabled=!1}}),setTimeout(()=>o.focus(),0),()=>{}}export{m as renderLogin};
