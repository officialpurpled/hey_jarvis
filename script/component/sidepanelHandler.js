
const sidePanel = document.querySelector('#side-panel');
const menuButton = document.querySelector('#menuBtn');

function openSidePanel() {
  if (!sidePanel) return;
  sidePanel.classList.add('is-visible');
  document.body.classList.add('sidebar-open');
  menuButton?.setAttribute('aria-expanded', 'true');
  updateSidePanelToggle(true);
  if (window.matchMedia('(min-width: 760px)').matches) {
    menuButton?.focus();
  } else {
    document.querySelector('#side-panel-close')?.focus();
  }
}

export function closeSidePanel() {
  if (!sidePanel) return;
  sidePanel.classList.remove('is-visible');
  document.body.classList.remove('sidebar-open');
  menuButton?.setAttribute('aria-expanded', 'false');
  updateSidePanelToggle(false);
  menuButton?.focus();
}

function updateSidePanelToggle(isOpen) {
  if (!menuButton) return;
  menuButton.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  menuButton.innerHTML = `<i data-lucide="${isOpen ? 'x' : 'list-minus'}" class="hicon"></i>`;
  lucide.createIcons();
}

function toggleSidePanel() {
  if (sidePanel?.classList.contains('is-visible')) {
    closeSidePanel();
  } else {
    openSidePanel();
  }
}

export function isSidePanelOpen() {
  return sidePanel?.classList.contains('is-visible') || false;
}

menuButton?.addEventListener('click', toggleSidePanel);
document.querySelector('#side-panel-close')?.addEventListener('click', closeSidePanel);

if (window.matchMedia('(min-width: 760px)').matches) {
  sidePanel?.classList.add('is-visible');
  document.body.classList.add('sidebar-open');
  menuButton?.setAttribute('aria-expanded', 'true');
  updateSidePanelToggle(true);
}

document.querySelector('#supportBtn')?.addEventListener('click', () => {
  window.open(
    'https://mail.google.com/mail/?view=cm&fs=1&to=officialpurpledragon01%40gmail.com',
    '_blank',
    'noopener,noreferrer'
  );
});

document.querySelector('#new-chat-btn')?.addEventListener('click', () => {
  // localStorage.removeItem('chats');
  closeSidePanel();
  window.location.reload();
});

