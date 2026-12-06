function updateChatList() {
  const chatList = document.querySelector('#chat-list-content');
  if (!chatList) return;

  let chats = null;
  try {
    chats = JSON.parse(localStorage.getItem('chats'));
  } catch {
    chats = null;
  }

  const messages = Array.isArray(chats?.messages) ? chats.messages : [];
  if (messages.length === 0) {
    chatList.textContent = 'No saved chat found';
    return;
  }

  const lastMessage = messages[messages.length - 1];
  const preview = String(lastMessage.content || '')
    .replace(/[*_`#[\]()]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 44);
  chatList.textContent = preview ? `${preview}${preview.length === 44 ? '...' : ''}` : 'Saved conversation';
}

updateChatList();

const chatContainer = document.querySelector('.chatMessages-container');
if (chatContainer) {
  const chatListObserver = new MutationObserver(() => updateChatList());
  chatListObserver.observe(chatContainer, { childList: true, subtree: true });
}
