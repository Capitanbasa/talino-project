import{b as y,h as M,j as T,g as H,k as R,l as U,u as N,m as F,n as Y}from"./index-DDSJtPDN.js";import{c as $}from"./ui-D_EHwwFb.js";const i="mt-1 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10";async function I(o){o.innerHTML=`
    <div class="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <header class="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <a href="#/workspace" class="text-sm text-ink-muted hover:text-brand-primary">← Workspace</a>
          <h1 class="mt-3 font-display text-3xl font-bold text-ink">User management</h1>
          <p class="mt-1 text-sm text-ink-muted">Add, edit, disable, or remove accounts and reset passwords.</p>
        </div>
        <button id="show-add-user" type="button" class="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-brand-primary to-accent-teal px-4 py-2.5 text-sm font-semibold text-[#042a2c] shadow-sm">
          ${y.users} Add user
        </button>
      </header>

      <p id="user-management-message" class="mb-4 hidden rounded-xl border px-4 py-3 text-sm" role="status"></p>

      <section id="create-user-panel" class="mb-6 hidden">
        ${$(`
          <form id="create-user-form" class="space-y-4 p-5">
            <div class="flex items-center justify-between gap-3">
              <h2 class="font-display text-lg font-semibold text-ink">New account</h2>
              <button id="cancel-create-user" type="button" class="rounded-lg p-2 text-ink-muted hover:bg-surface-alt" aria-label="Close">${y.x}</button>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block text-sm font-medium text-ink">Username
                <input name="username" type="text" autocomplete="username" required maxlength="254" class="${i}" />
              </label>
              <label class="block text-sm font-medium text-ink">Role
                <select name="role" class="${i}">
                  <option value="client" selected>Client</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
              <label data-client-field class="block text-sm font-medium text-ink">Client
                <select name="client_slug" class="${i}" required></select>
              </label>
              <label class="block text-sm font-medium text-ink">Password
                <input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required class="${i}" />
              </label>
              <label class="block text-sm font-medium text-ink">Confirm password
                <input name="confirm_password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required class="${i}" />
              </label>
            </div>
            <p class="text-xs text-ink-muted">Passwords must be at least 12 characters. Client accounts can access only their assigned client.</p>
            <p data-form-error class="hidden text-sm text-negative" role="alert"></p>
            <button type="submit" class="rounded-xl bg-linear-to-r from-brand-primary to-accent-teal px-4 py-2.5 text-sm font-semibold text-[#042a2c]">Create account</button>
          </form>
        `)}
      </section>

      <div id="user-list" class="space-y-3">
        <div class="flex items-center justify-center py-12">
          <div class="h-8 w-8 animate-spin rounded-full border-2 border-accent-violet/30 border-t-accent-violet"></div>
        </div>
      </div>

      <div id="user-dialog-root"></div>
    </div>`;const u=o.querySelector("#user-list"),x=o.querySelector("#user-management-message"),f=o.querySelector("#create-user-panel"),r=o.querySelector("#create-user-form"),w=r.elements.role,S=r.querySelector("[data-client-field]"),h=r.elements.client_slug,c=R();let k=[];const m=(t,s=!1)=>{x.textContent=t,x.className=`mb-4 rounded-xl border px-4 py-3 text-sm ${s?"border-negative/25 bg-negative/5 text-negative":"border-positive/25 bg-positive/5 text-positive"}`},L=()=>{x.textContent="",x.className="mb-4 hidden rounded-xl border px-4 py-3 text-sm"},g=()=>{const t=w.value==="client";S.classList.toggle("hidden",!t),h.required=t};function _(t){if(t.length===0){u.innerHTML=$(`
        <div class="px-5 py-12 text-center">
          <span class="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-accent-violet/10 text-accent-violet [&_svg]:h-6 [&_svg]:w-6">${y.users}</span>
          <p class="text-sm text-ink-muted">No user accounts yet.</p>
        </div>`);return}const s=Object.fromEntries(k.map(e=>[e.slug,e.name]));u.innerHTML=t.map(e=>{const n=e.username===(c==null?void 0:c.username),a=e.role==="client"?`Client · ${d(s[e.client_slug]||e.client_slug||"Unassigned")}`:"Admin",l=e.is_active?'<span class="rounded-full bg-positive/10 px-2.5 py-1 text-xs font-medium text-positive">Active</span>':'<span class="rounded-full bg-surface-alt px-2.5 py-1 text-xs font-medium text-ink-muted">Disabled</span>';return $(`
        <article class="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="font-semibold text-ink">${d(e.username)}</h2>
              ${l}
              ${n?'<span class="text-xs text-ink-faint">You</span>':""}
            </div>
            <p class="mt-1 text-sm text-ink-muted">${a}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" data-action="edit" data-username="${d(e.username)}" ${n?'disabled title="Another admin must edit your account details."':""} class="rounded-lg border border-border px-3 py-2 text-xs font-medium text-ink hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-40">Edit</button>
            <button type="button" data-action="password" data-username="${d(e.username)}" class="rounded-lg border border-border px-3 py-2 text-xs font-medium text-ink hover:bg-surface-alt">Change password</button>
            <button type="button" data-action="delete" data-username="${d(e.username)}" ${n?'disabled title="You cannot delete your own account."':""} class="rounded-lg border border-negative/25 px-3 py-2 text-xs font-medium text-negative hover:bg-negative/5 disabled:cursor-not-allowed disabled:opacity-40">Delete</button>
          </div>
        </article>`)}).join(""),u.querySelectorAll("[data-action]").forEach(e=>{e.addEventListener("click",()=>{const n=t.find(a=>a.username===e.dataset.username);n&&(e.dataset.action==="edit"&&A(n),e.dataset.action==="password"&&j(n),e.dataset.action==="delete"&&D(n))})})}function q(t,s=""){t.innerHTML=`
      <option value="">Select a client</option>
      ${k.map(e=>`<option value="${d(e.slug)}">${d(e.name)} (${d(e.slug)})</option>`).join("")}`,t.value=s}function E(t){const s=t.elements.role,e=t.querySelector("[data-client-field]"),n=t.elements.client_slug,a=()=>{const l=s.value==="client";e.classList.toggle("hidden",!l),n.required=l};s.addEventListener("change",a),a()}async function b(){L();const[t,s]=await Promise.all([T(),H()]);k=s,q(h),_(t)}function p(){o.querySelector("#user-dialog-root").innerHTML=""}function C(t,s,e){var a;const n=o.querySelector("#user-dialog-root");n.innerHTML=`
      <div class="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" data-dialog-backdrop>
        <section role="dialog" aria-modal="true" aria-labelledby="user-dialog-title" class="w-full max-w-lg rounded-2xl border border-border bg-surface-raised p-5 shadow-2xl">
          <div class="mb-4 flex items-center justify-between gap-3">
            <h2 id="user-dialog-title" class="font-display text-xl font-semibold text-ink">${d(t)}</h2>
            <button type="button" data-dialog-close class="rounded-lg p-2 text-ink-muted hover:bg-surface-alt" aria-label="Close">${y.x}</button>
          </div>
          ${s}
        </section>
      </div>`,n.querySelector("[data-dialog-close]").addEventListener("click",p),n.querySelector("[data-dialog-backdrop]").addEventListener("click",l=>{l.target===l.currentTarget&&p()}),e(n),(a=n.querySelector("input, select, button"))==null||a.focus()}function A(t){C("Edit account",`
      <form id="edit-user-form" class="space-y-4">
        <label class="block text-sm font-medium text-ink">Username
          <input name="username" type="text" required maxlength="254" class="${i}" value="${d(t.username)}" />
        </label>
        <label class="block text-sm font-medium text-ink">Role
          <select name="role" class="${i}">
            <option value="client">Client</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label data-client-field class="block text-sm font-medium text-ink">Client
          <select name="client_slug" class="${i}" required></select>
        </label>
        <label class="flex items-center gap-3 text-sm font-medium text-ink">
          <input name="is_active" type="checkbox" class="h-4 w-4 accent-brand-primary" />
          Account active
        </label>
        <p data-form-error class="hidden text-sm text-negative" role="alert"></p>
        <div class="flex justify-end gap-2">
          <button type="button" data-dialog-close class="rounded-xl border border-border px-4 py-2 text-sm text-ink hover:bg-surface-alt">Cancel</button>
          <button type="submit" class="rounded-xl bg-linear-to-r from-brand-primary to-accent-teal px-4 py-2 text-sm font-semibold text-[#042a2c]">Save changes</button>
        </div>
      </form>
    `,s=>{const e=s.querySelector("#edit-user-form");e.elements.role.value=t.role,e.elements.is_active.checked=t.is_active,q(e.elements.client_slug,t.client_slug||""),E(e),e.querySelector("[data-dialog-close]").addEventListener("click",p),e.addEventListener("submit",async n=>{n.preventDefault();const a=e.querySelector("[data-form-error]");a.classList.add("hidden");const l=e.querySelector('[type="submit"]');l.disabled=!0;try{await N(t.username,{username:e.elements.username.value,role:e.elements.role.value,client_slug:e.elements.role.value==="client"?e.elements.client_slug.value:null,is_active:e.elements.is_active.checked}),p(),await b(),m(`Updated "${e.elements.username.value.trim()}".`)}catch(v){a.textContent=v.message,a.classList.remove("hidden")}finally{l.disabled=!1}})})}function j(t){C(`Change password · ${t.username}`,`
      <form id="password-user-form" class="space-y-4">
        <p class="text-sm text-ink-muted">Password must be between 12 and 128 bytes. This will sign the user out of existing sessions.</p>
        <label class="block text-sm font-medium text-ink">New password
          <input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required class="${i}" />
        </label>
        <label class="block text-sm font-medium text-ink">Confirm new password
          <input name="confirm_password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required class="${i}" />
        </label>
        <p data-form-error class="hidden text-sm text-negative" role="alert"></p>
        <div class="flex justify-end gap-2">
          <button type="button" data-dialog-close class="rounded-xl border border-border px-4 py-2 text-sm text-ink hover:bg-surface-alt">Cancel</button>
          <button type="submit" class="rounded-xl bg-linear-to-r from-brand-primary to-accent-teal px-4 py-2 text-sm font-semibold text-[#042a2c]">Change password</button>
        </div>
      </form>
    `,s=>{const e=s.querySelector("#password-user-form");e.querySelector("[data-dialog-close]").addEventListener("click",p),e.addEventListener("submit",async n=>{n.preventDefault();const a=e.querySelector("[data-form-error]");a.classList.add("hidden");const l=e.elements.password.value;if(l!==e.elements.confirm_password.value){a.textContent="Passwords do not match.",a.classList.remove("hidden");return}const v=e.querySelector('[type="submit"]');v.disabled=!0;try{if(await F(t.username,l),p(),t.username===(c==null?void 0:c.username)){await Y();return}await b(),m(`Password changed for "${t.username}".`)}catch(P){a.textContent=P.message,a.classList.remove("hidden")}finally{v.disabled=!1}})})}async function D(t){if(t.username===(c==null?void 0:c.username)){m("You cannot delete your own account.",!0);return}if(window.confirm(`Permanently delete the account "${t.username}"?`))try{await U(t.username),await b(),m(`Deleted "${t.username}".`)}catch(s){m(s.message,!0)}}o.querySelector("#show-add-user").addEventListener("click",()=>{L(),f.classList.toggle("hidden"),f.classList.contains("hidden")||r.elements.username.focus()}),o.querySelector("#cancel-create-user").addEventListener("click",()=>{r.reset(),g(),f.classList.add("hidden")}),w.addEventListener("change",g),r.addEventListener("submit",async t=>{t.preventDefault();const s=r.querySelector("[data-form-error]");s.classList.add("hidden");const e=r.elements.password.value;if(e!==r.elements.confirm_password.value){s.textContent="Passwords do not match.",s.classList.remove("hidden");return}const n=r.querySelector('[type="submit"]');n.disabled=!0;try{const a=w.value;await M({username:r.elements.username.value,role:a,client_slug:a==="client"?h.value:null,password:e}),r.reset(),g(),f.classList.add("hidden"),await b(),m("Account created.")}catch(a){s.textContent=a.message,s.classList.remove("hidden")}finally{n.disabled=!1}}),g();try{await b()}catch(t){u.textContent=t.message}}function d(o){return String(o??"").replace(/[&<>"']/g,u=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[u])}export{I as renderUserManagement};
