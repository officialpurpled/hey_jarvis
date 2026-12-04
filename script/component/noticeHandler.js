//Notice Modal
function noticeHandler(isActive) {
  const modal = document.querySelector('#notice-modal')

  if (!modal) return;

  const alreadyOpen = localStorage.getItem('noticeOpen') === 'opened'

  if (isActive) {
    if (!alreadyOpen) {
      modal.style.display = 'flex'
      localStorage.setItem('noticeOpen', 'opened')
    }
  } else {
    modal.style.display = 'none'
  }
}

document.querySelector('#notice-modal .close').addEventListener('click', () => {
  noticeHandler(false);
});

export default noticeHandler