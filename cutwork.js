/* Cutwork UI 0.1.0-dev | experimental */
// Optional enhancement for native modal dialogs. No runtime dependencies.
export function initDialogs(root = document) {
  const handler = event => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const trigger = event.target.closest('button[data-cw-dialog-open]');
    if (!trigger || trigger.disabled || !root.contains(trigger)) return;
    const id = trigger.getAttribute('data-cw-dialog-open');
    const dialog = trigger.ownerDocument.getElementById(id);
    if (dialog instanceof HTMLDialogElement && !dialog.open) dialog.showModal();
  };
  root.addEventListener('click', handler);
  return () => root.removeEventListener('click', handler);
}

// Manual activation tabs: arrow keys move focus, Enter/Space activate.
export function initTabs(root = document) {
  const cleanups = [];
  for (const list of root.querySelectorAll('[data-cw-tabs]')) {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(tab => tab.ownerDocument.getElementById(tab.getAttribute('aria-controls')));
    if (!tabs.length || panels.some(panel => !panel || panel.getAttribute('role') !== 'tabpanel') || new Set(panels).size !== tabs.length) continue;
    const activate = i => {
      tabs.forEach((tab,j) => {
        tab.setAttribute('aria-selected',String(i===j));
        tab.tabIndex = i===j ? 0 : -1;
        panels[j].hidden = i!==j;
      });
    };
    activate(Math.max(0,tabs.findIndex(t=>t.getAttribute('aria-selected')==='true')));
    const click = event => {
      const i = tabs.indexOf(event.target.closest?.('[role="tab"]'));
      if(i>=0) activate(i);
    };
    const key = event => {
      const i = tabs.indexOf(event.target);
      if(i<0) return;
      const rtl = getComputedStyle(list).direction === 'rtl';
      const next = {'ArrowRight':(i+(rtl?-1:1)+tabs.length)%tabs.length,'ArrowLeft':(i+(rtl?1:-1)+tabs.length)%tabs.length,'Home':0,'End':tabs.length-1}[event.key];
      if(typeof next === 'number') {event.preventDefault(); tabs[next].focus();}
    };
    list.addEventListener('click',click); list.addEventListener('keydown',key);
    cleanups.push(()=>{list.removeEventListener('click',click);list.removeEventListener('keydown',key);});
  }
  return ()=>cleanups.forEach(fn=>fn());
}

// Use a pre-existing role=status region. Text only, no HTML injection.
export function notify(region, message) {
  if (!(region instanceof HTMLElement)) throw new TypeError('Expected a notification element');
  region.textContent = String(message);
}
export function clearNotice(region) { region.textContent = ''; }
