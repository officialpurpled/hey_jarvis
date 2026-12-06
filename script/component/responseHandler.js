import { api_key, method } from '../utils/api.js'
import { statusElem } from './updateHandler.js';
import { addTypingModal, createMsg, logErr, removeTypingModal } from './renderMessage.js';
import { sendbtn, liveStatus, loadStorage } from '../jarvis_engine_v3.js';

//main handler //dynamic
export function aiAgent(prompt) { //command or text
  statusElem.style.backgroundColor = 'orange'
  sendbtn.disabled = true

  addTypingModal()

  const memory = loadStorage()

  try {
    fetch(api_key, {
      method: method,
      headers: {
        // 'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        command: prompt,
        memory: memory.messages
      })
    })
      .then(res => {
        if (!res.ok) {
          removeTypingModal()
          logErr("System", 'There is an annomally within the system. Contact the support team or checkback later')
          liveStatus(false)
          sendbtn.disabled = false
          return;
        }
        return res.json();
      })
      .then(data => {
        removeTypingModal()
        createMsg('Jarvis', data.message);
        liveStatus(true)
      })
      .catch((err) => {
        removeTypingModal()
        logErr("System", `Slow or No internet connection.{${err.message}}`)
        liveStatus(false)
        sendbtn.disabled = false
        console.log(err)
      });
  } catch (error) {
    removeTypingModal()
    logErr("System", error.message)
    liveStatus(false)
    console.log(error)
    sendbtn.disabled = false
  }
}
