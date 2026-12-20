(function initHaloUi(global) {
  'use strict';

  const { dom, features } = global.Halo;
  let confirmCallback = null;

  function toast(message, type) {
    const host = dom.id('toastHost');
    if (!host) return;
    const element = document.createElement('div');
    element.className = `toast${type ? ` ${type}` : ''}`;
    element.textContent = message;
    host.appendChild(element);
    setTimeout(() => {
      element.classList.add('fade');
      setTimeout(() => element.remove(), 250);
    }, 2500);
  }

  function openModal(id) {
    const modal = dom.id(id);
    if (!modal) return false;
    modal.classList.add('show');
    return true;
  }

  function closeModal(id) {
    const modal = dom.id(id);
    if (!modal) return false;
    modal.classList.remove('show');
    return true;
  }

  function askConfirm(title, text, callback) {
    const titleElement = dom.id('confirmTitle');
    const textElement = dom.id('confirmText');
    if (titleElement) titleElement.textContent = title;
    if (textElement) textElement.textContent = text;
    confirmCallback = typeof callback === 'function' ? callback : null;
    openModal('confirmModal');
  }

  dom.all('[data-close]').forEach(button => {
    dom.on(button, 'click', () => closeModal(button.dataset.close));
  });

  dom.all('.modal-backdrop').forEach(backdrop => {
    dom.on(backdrop, 'click', event => {
      if (event.target === backdrop) backdrop.classList.remove('show');
    });
  });

  dom.on(dom.id('confirmOk'), 'click', () => {
    closeModal('confirmModal');
    const callback = confirmCallback;
    confirmCallback = null;
    callback?.();
  });

  dom.delegate(document, 'click', '.nav-item', (_event, button) => {
    const target = button.dataset.screen;
    const screen = target ? dom.id(target) : null;
    if (!screen) return;
    dom.all('.nav-item').forEach(item => item.classList.remove('active'));
    dom.all('.screen').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    screen.classList.add('active');
    global.scrollTo?.({ top:0, behavior:'smooth' });
    if (target === 'today') global.gcalLoad?.();
    if (target === 'habits') global.renderHabits?.();
  }, { capture:true });

  const api = Object.freeze({ toast, openModal, closeModal, askConfirm });
  global.toast = toast;
  global.openModal = openModal;
  global.closeModal = closeModal;
  global.askConfirm = askConfirm;
  features.register('ui', api);
  document.documentElement.dataset.haloUi = 'ready';
})(window);
