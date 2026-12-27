import"./editor.js";var e=null,t=null,n=`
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
  /* Help text at 16 px on lines of 1.5, at most about 60 characters (ADR-0038 decision 5) */
  width: min(30em, calc((100vw - 16px) / var(--urd-chrome-scale, 1)));
  max-height: calc((100vh - 16px) / var(--urd-chrome-scale, 1)); overflow-y: auto;
  /* The card is admin chrome, not part of the page being built: it keeps the
     admin's size at any preview zoom (the text toolbar's and the image
     editor's counter-scale) and takes the admin's colours, which the editor
     reports as --urd-admin-* (urd-admin-theme in urd.js). The anchor is set by
     JS in viewport coordinates, so the origin is that corner. */
  transform: scale(var(--urd-chrome-scale, 1));
  transform-origin: top left;
  padding: 12px 14px; border-radius: 10px;
  background: var(--urd-admin-surface, #151a23);
  color: var(--urd-admin-text, #e8eaf0);
  border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
  box-shadow: 0 12px 36px rgb(0 0 0 / 55%);
  font: 16px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
}
.urd-hint-card ul { margin: 8px 0 0; padding-left: 16px; display: grid; gap: 5px; }
body.urd-chrome-off .urd-hint-chip,
body.urd-chrome-off .urd-hint-card { display: none !important; }
`;function r(){if(document.getElementById(`urd-hint-css`))return;let e=document.createElement(`style`);e.id=`urd-hint-css`,e.textContent=n,document.head.appendChild(e)}function i(){t?.(),e?.remove(),t=e=null}function a(n,{title:a,lines:o=[]}){r(),i();let s=document.createElement(`div`);s.className=`urd-hint-card`;let c=document.createElement(`strong`);c.textContent=a,s.appendChild(c);let l=document.createElement(`ul`);for(let e of o){let t=document.createElement(`li`);t.textContent=e,l.appendChild(t)}s.appendChild(l),document.body.appendChild(s),e=s;let u=(n.getClientRects().length?n:n.closest(`.urd-block`)??n).getBoundingClientRect(),d=Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--urd-chrome-scale`))||1,f=s.offsetWidth*d,p=s.offsetHeight*d;s.style.left=`${Math.max(8,Math.min(u.left,window.innerWidth-f-8))}px`;let m=u.bottom+8;m+p>window.innerHeight-8&&(m=Math.max(8,u.top-p-8)),s.style.top=`${m}px`;let h=e=>{!s.contains(e.target)&&e.target!==n&&i()},g=e=>{e.key===`Escape`&&i()};return setTimeout(()=>{document.addEventListener(`pointerdown`,h,!0),document.addEventListener(`keydown`,g,!0)},0),t=()=>{document.removeEventListener(`pointerdown`,h,!0),document.removeEventListener(`keydown`,g,!0)},s}function o(t,n){e?i():a(t,n)}export{o as t};