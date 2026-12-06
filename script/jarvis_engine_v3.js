import { statusElem, inputField, showToast, clearField } from './component/updateHandler.js';
import { createMsg, loadMsg, logErr } from './component/renderMessage.js';
import { formatCodeMsg } from './utils/codeBlockFormatter.js';
import { handlePrompt } from './component/promptHandler.js';
import { base_uri } from './utils/api.js';
import { genCID, genUID } from './utils/genId.js';
import { loadProfileAvatar } from './component/profileHandler.js';
import './component/chatListHandler.js';
import noticeHandler from './component/noticeHandler.js';

marked.setOptions({
  breaks: true,
  gfm: true
});

lucide.createIcons()

let currentChat = {}

export let isActive = false

export const sendbtn = document.querySelector('#sendBtn')

const textarea = document.querySelector('textarea')
const loadingModal = document.querySelector('.loading-modal');

const toggle = document.querySelector('#themeBtn');
const themeKey = 'jarvisTheme';

let isDark = localStorage.getItem(themeKey) === 'dark';

function toggleTheme() {
  if (!toggle) return;
  isDark = !isDark;
  localStorage.setItem(themeKey, isDark ? 'dark' : 'light');

  if (isDark) {
    document.body.classList.add('dark');
    document.documentElement.classList.add('dark');
    toggle.innerHTML = `<i data-lucide="sun" class="hicon"></i>`;
  } else {
    document.body.classList.remove('dark');
    document.documentElement.classList.remove('dark');
    toggle.innerHTML = `<i data-lucide="moon" class="hicon"></i>`;
  }

  lucide.createIcons();
}

export function loadStorage() {
  let raw = localStorage.getItem('chats');
  let oldMemory;
  try {
    oldMemory = raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.warn('Corrupted chats entry, will reset.', e);
    oldMemory = null;
  }

  if (!oldMemory || typeof oldMemory !== 'object' || Array.isArray(oldMemory)) {
    const savedId = localStorage.getItem('jarvisToken');
    const uId = savedId ? savedId : `user-${genUID()}`;

    const memory = {
      userId: uId,
      messages: Array.isArray(oldMemory) ? oldMemory : []
    };

    localStorage.setItem('chats', JSON.stringify(memory));
    localStorage.setItem('jarvisToken', uId);
    return memory;
  }

  if (!Array.isArray(oldMemory.messages)) {
    oldMemory.messages = Array.isArray(oldMemory.message) ? oldMemory.message : [];
  }

  if (!oldMemory.userId) { //end=sore usr
    oldMemory.userId = localStorage.getItem('jarvisToken') || `user-${genUID()}`;
  }

  localStorage.setItem('chats', JSON.stringify(oldMemory));
  localStorage.setItem('jarvisToken', oldMemory.userId);

  return oldMemory;
}

export function loadNewStorage() {
  const oldMemo = JSON.parse(localStorage.getItem('chats'))
  let memory = {
    userId: oldMemo.userId,
    chats: [{
      chatId: `chat-${genCID()}`,
      messages: oldMemo.messages
    }]
  }

  localStorage.setItem('jai-chats', JSON.stringify(memory))
}

// loadNewStorage()

export function liveStatus(param) {
  isActive = param
  statusElem.style.backgroundColor = `${param ? 'green' : 'red'}`
  sendbtn.disabled = param ? false : true
}


function loadOldChat() {
  try {
    const prevChat = loadStorage();

    if (prevChat.messages.length === 0) {
      showToast('Welcome Human!, I\'m Jarvis AI')
      return;
    }

    prevChat.messages.forEach((chat) => {
      const sender = chat.role === 'assistant' ? 'Jarvis' : 'You';
      const time = chat.time ?? new Date().toLocaleTimeString();
      const content = chat.content ?? '';
      loadMsg(sender, content, time);
    });

  } catch (error) {
    showToast('Error loading previous chat.')
    logErr('System', error.message)
    console.error('Error loading previous chat:', error);
  }
}

// load state //auto
document.addEventListener('DOMContentLoaded', async () => {
  if (isDark) {
    document.body.classList.add('dark');
    document.documentElement.classList.add('dark');
    toggle.innerHTML = `<i data-lucide="sun" class="hicon"></i>`;
    lucide.createIcons();
  }

  statusElem.style.backgroundColor = 'orange'
  sendbtn.disabled = true

  loadProfileAvatar().catch(error => {
    console.error('Unable to load saved profile photo:', error);
    showToast('Unable to load the saved profile photo.');
  });

  try {
    const response = await fetch(base_uri);
    if (!response.ok) {
      showToast('Please try reloading the page');
      liveStatus(false);
      return;
    }

    const data = await response.json();
    if (!data.success) {
      showToast('Unable to connect to the server');
      liveStatus(false);
      return;
    }

    loadOldChat();
    formatCodeMsg(document.querySelectorAll('.jarvis .message'));
    liveStatus(true);

    setTimeout(() => {
      noticeHandler(isActive)
    }, 3000)

  } catch (error) {
    logErr('System', 'Poor or no internet connection.');
    liveStatus(false);
    console.log(error);
  } finally {
    loadingModal.classList.remove('isLoading');
  }
});

//theme change
toggle.addEventListener('click', toggleTheme);

//change state //manual
sendbtn.addEventListener('click', (e) => {
  e.preventDefault()
  const text = inputField.value

  if (!text) return
  // user messagge
  createMsg('You', text)
  textarea.style.height = '21px'

  // ai message //hardcoded only
  handlePrompt(text)
})

//enter key
textarea.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && isActive) {
    e.preventDefault()
    const text = inputField.value

    if (!text) return
    // create user messagge
    createMsg('You', text)
    textarea.style.height = '26px'

    // then ai message \hardcoded + dynamic/
    handlePrompt(text)
  }
})

//add file
document.querySelector('#addFileBtn').addEventListener('click', e => {
  e.preventDefault();
  showToast('Feature coming soon..');
});

//use mic
document.querySelector('#micBtn').addEventListener('click', e => {
  e.preventDefault();
  showToast('Feature coming soon..');
});

// Keep the app shell inside the visible viewport when the on-screen keyboard opens.
const app = document.querySelector('.app');
const visualViewport = window.visualViewport;
let stopViewportSync;

function startViewportSync() {
  if (stopViewportSync) return;

  let frame = null;
  const updateViewport = () => {
    if (frame !== null) return;

    frame = window.requestAnimationFrame(() => {
      frame = null;
      const height = visualViewport ? visualViewport.height : window.innerHeight;
      const top = visualViewport ? visualViewport.offsetTop : 0;
      const heightValue = `${Math.round(height)}px`;
      const topValue = `${Math.round(top)}px`;

      if (app.style.getPropertyValue('--app-viewport-height') !== heightValue) {
        app.style.setProperty('--app-viewport-height', heightValue);
      }
      if (app.style.getPropertyValue('--app-viewport-top') !== topValue) {
        app.style.setProperty('--app-viewport-top', topValue);
      }
    });
  };

  window.addEventListener('resize', updateViewport);
  window.addEventListener('orientationchange', updateViewport);
  if (visualViewport) {
    visualViewport.addEventListener('resize', updateViewport);
    visualViewport.addEventListener('scroll', updateViewport);
  }

  stopViewportSync = () => {
    if (frame !== null) window.cancelAnimationFrame(frame);
    window.removeEventListener('resize', updateViewport);
    window.removeEventListener('orientationchange', updateViewport);
    if (visualViewport) {
      visualViewport.removeEventListener('resize', updateViewport);
      visualViewport.removeEventListener('scroll', updateViewport);
    }
    stopViewportSync = null;
  };

  updateViewport();
}

window.addEventListener('pagehide', () => {
  if (stopViewportSync) stopViewportSync();
});
window.addEventListener('pageshow', startViewportSync);
startViewportSync();

// control textarea height
textarea.addEventListener('input', () => {
  textarea.style.height = '21px'
  // form.style.height = '60px'

  textarea.style.height = textarea.scrollHeight + 'px';
  // form.style.height = form.scrollHeight + 'px';
})
