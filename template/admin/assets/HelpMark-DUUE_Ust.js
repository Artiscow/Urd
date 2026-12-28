import{$i as e,Ca as t,Ci as n,Ea as r,Ta as i,Ti as a,Zi as o,_t as s,ka as c,oa as l,pa as u}from"./editor.js";var d=null,f=null,p=null,m=`
.urd-hint-chip {
  position: absolute; top: -32px; z-index: 1001;
  right: calc(18px * var(--urd-chrome-scale, 1));
  transform: rotate(calc(-1 * var(--urd-block-rot, 0deg))) scale(var(--urd-chrome-scale, 1));
  transform-origin: bottom right;
  width: 32px; height: 32px;
  display: inline-flex; align-items: center; justify-content: center;
  padding: 0; border-radius: 50%;
  /* A transparent border is an invisible bridge down to the block edge, so hover survives the trip up */
  border: 6px solid transparent;
  background: color-mix(in srgb, var(--urd-admin-accent, #5f6a75) 80%, black);
  background-clip: padding-box;
  color: #fff; cursor: pointer;
  /* The keyboard's focus is a line on the disk's own edge, inside the bridge */
  --urd-line: currentColor; --urd-line-in: -8px;
  opacity: 0; pointer-events: none; transition: opacity 0.15s;
}
.urd-hint-chip .urd-i { width: var(--urd-icon, 16px); height: var(--urd-icon, 16px); }
.urd-block:hover .urd-hint-chip,
.urd-hint-chip:focus-visible {
  opacity: 0.92; pointer-events: auto;
}
/* On a block's bar the chip is the bar's last tool, after the tools, so a bar wider than its block never stands over it: it takes the bar's look, size and colours as the tools do, and shows with the bar. A section's bar holds it the same way. */
.urd-edit-toolbar .urd-bar-body > .urd-hint-chip,
.urd-section-toolbar > .urd-hint-chip {
  position: static; inset: auto; transform: none; width: auto;
  opacity: 1; pointer-events: auto;
}
.urd-section-toolbar > .urd-hint-chip { --urd-line-in: -2px; }
.urd-hint-card {
  position: fixed; z-index: 100003;
  /* Help text at 16 px on lines of 1.5, about 60 characters wide (ADR-0038 decision 5) */
  box-sizing: border-box; width: min(30em + 30px, calc((100vw - 16px) / var(--urd-chrome-scale, 1)));
  max-height: calc((100vh - 16px) / var(--urd-chrome-scale, 1)); overflow-y: auto; overscroll-behavior: contain;
  /* The admin's size at any zoom of the preview, from the corner the script places it by */
  transform: scale(var(--urd-chrome-scale, 1));
  transform-origin: top left;
  display: grid; gap: 10px;
  padding: 14px; border-radius: var(--urd-admin-radius-float, 12px);
  background: var(--urd-admin-surface, #151a23);
  color: var(--urd-admin-text, #e8eaf0);
  border: 1px solid var(--urd-admin-edge, #7d8186);
  box-shadow: var(--urd-admin-shadow-menu, 0 8px 24px rgb(0 0 0 / 40%));
  font: 16px/1.5 var(--urd-font-ui, var(--urd-chrome-font, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif));
}
.urd-hint-card > * { margin: 0; }
.urd-hint-card > strong { font-weight: 600; }
.urd-hint-card > ul { display: grid; gap: 6px; padding-left: 20px; }
body.urd-chrome-off .urd-hint-chip,
body.urd-chrome-off .urd-hint-card { display: none !important; }
`;function h(){if(document.getElementById(`urd-hint-css`))return;let e=document.createElement(`style`);e.id=`urd-hint-css`,e.textContent=m,document.head.appendChild(e)}function g(){p?.(),d?.remove(),p=f=d=null}function _(e,{title:t,lines:n=[]}){h(),g();let r=document.createElement(`div`);r.className=`urd-hint-card`,r.id=`urd-hint-card`,r.setAttribute(`role`,`status`);let i=document.createElement(`strong`);i.textContent=t,r.appendChild(i);let a=n.length>1,o=a?r.appendChild(document.createElement(`ul`)):r;for(let e of n){let t=document.createElement(a?`li`:`p`);t.textContent=e,o.appendChild(t)}document.body.appendChild(r),d=r,f=e,e.setAttribute(`aria-expanded`,`true`),e.setAttribute(`aria-controls`,r.id);let s=e.getClientRects().length>0,c=(s?e:e.closest(`.urd-block`)??e).getBoundingClientRect(),l=Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--urd-chrome-scale`))||1,{clientWidth:u,clientHeight:m}=document.documentElement,_=r.offsetWidth*l,v=r.offsetHeight*l;r.style.left=`${Math.max(8,Math.min(c.left,u-_-8))}px`;let y=c.bottom+8;y+v>m-8&&(y=Math.max(8,c.top-v-8));let b=c.top-16,x=m-c.bottom-16,S=Math.max(b,x);s&&u-_<24&&v>S&&S>120*l&&(r.style.maxHeight=`${S/l}px`,y=x>=b?c.bottom+8:8),r.style.top=`${y}px`;let C=t=>{!r.contains(t.target)&&!e.contains(t.target)&&g()},w=e=>{e.key!==`Escape`||e.defaultPrevented||(e.preventDefault(),e.stopPropagation(),g())},T=setTimeout(()=>{document.addEventListener(`pointerdown`,C,!0),document.addEventListener(`keydown`,w,!0)},0);return p=()=>{clearTimeout(T),e.setAttribute(`aria-expanded`,`false`),e.removeAttribute(`aria-controls`),document.removeEventListener(`pointerdown`,C,!0),document.removeEventListener(`keydown`,w,!0)},r}var v=e(`<span class="kit help-mark svelte-1e0j2e0"><!></span>`);function y(e,p){r(p,!0);var m=v(),h=u(m);{let e=t(()=>n(`destHelp`)),r=t(()=>a(`hint.how`,{title:p.title}));s(h,{quiet:!0,style:`color: var(--urd-color-quiet)`,get icon(){return l(e)},get label(){return l(r)},expanded:!1,onclick:e=>function(e,t){d&&f===e?g():_(e,t)}(e.currentTarget,{title:p.title,lines:p.lines})})}c(m),o(e,m),i()}export{y as t};