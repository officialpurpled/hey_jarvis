import { formatTime } from "../utils/formatter.js"
import { formatCodeMsg } from "../utils/codeBlockFormatter.js"
import { clearField, autoscroll, addMemory } from "./updateHandler.js"

const chatBox = document.querySelector('.chatMessages-container')
const retryActions = new Map()
let nextRetryId = 0

chatBox.addEventListener('click', event => {
  const retryButton = event.target.closest('.retryBtn')
  if (!retryButton) return

  const retry = retryActions.get(retryButton.dataset.retryId)
  if (!retry) return

  retryActions.delete(retryButton.dataset.retryId)
  retryButton.closest('.system').remove()
  retry()
})

function buildHtml(user, text, time) {
  //img component 
  // const img = `
  //     <img src="../image/${user ? 'avatar.png' : 'jarvis-bk.png'}" alt="icons" class="c-avatar"}">
  //   `
  //message component 
  const body = `
      <div class="message">
        <div class="text">
          ${DOMPurify.sanitize(marked.parse(text))}
        </div>
        <div class="time">
          <i>${formatTime(time)}</i>
        </div>
      </div>
    `
  return `
    <div class="${user ? 'user' : 'jarvis'}">
     
      ${body}
    
    </div>
  `
}

//error msg
export function logErr(from, error, onRetry) {
  // const time = new Date().toLocaleTimeString()
  // const ui1 = `
  //   <div class="system">
  //     <div class="jarvis-avatar-holder">
  //       <img src="image/avatar.png" alt="icons" class="c-avatar">
  //     </div>
  //     <div class="message">
  //       <div class="head">
  //         <b>${from}</b>
  //         <i class="time">${time.split(':')[0]}:${time.split(':')[1]}</i>
  //       </div>
  //       <div class="body">
  //         ${DOMPurify.sanitize(marked.parse(error))} 
  //       </div>
  //     </div>
  //   </div>
  // `
  let retryButton = ''
  if (onRetry) {
    const retryId = String(++nextRetryId)
    retryActions.set(retryId, onRetry)
    retryButton = `
      <button type="button" class="retryBtn" data-retry-id="${retryId}">
        <i data-lucide="cycle"></i>
        retry
      </button>
    `
  }

  const ui2 = `
    <div class="system">
      ${from}: ${DOMPurify.sanitize(marked.parse(error))}
      ${retryButton}
    </div>
  `

  // build chat
  chatBox.innerHTML += ui2

  if (onRetry) lucide.createIcons()
  autoscroll();
}

//Adds new Message
export function createMsg(from, text) {
  const user = from === 'You'
  const time = new Date().toLocaleTimeString()

  if (text === '') return;

  // build chat
  chatBox.innerHTML += buildHtml(user, text, time)
  addMemory(
    user ? 'user' : 'assistant',
    text,
    time
  )
  clearField();

  // Wait for DOM to settle, format code blocks, then scroll to final height
  requestAnimationFrame(() => {
    formatCodeMsg(document.querySelectorAll('.jarvis .message'))
    autoscroll();
  })
}

export function addTypingModal() {
  const skeleton = `
      <div class="typing-chat">
        <div class="content">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div > 
    `
  chatBox.innerHTML += skeleton
}

export function removeTypingModal() {
  document.querySelector('.typing-chat').remove()
}

//Adds Old Message
export function loadMsg(from, text, time) {
  const user = from === 'You';

  // build chat
  chatBox.innerHTML += buildHtml(user, text, time)
  requestAnimationFrame(() => {
    autoscroll();
  })
}
