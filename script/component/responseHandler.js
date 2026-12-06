import { api_key, method } from '../utils/api.js'
import { statusElem } from './updateHandler.js';
import { addTypingModal, createMsg, logErr, removeTypingModal } from './renderMessage.js';
import { sendbtn, liveStatus, loadStorage } from '../jarvis_engine_v3.js';

//main handler //dynamic
export async function aiAgent(prompt) { //command or text
  statusElem.style.backgroundColor = 'orange'
  sendbtn.disabled = true

  addTypingModal()

  const memory = loadStorage()

  try {
    const res = await fetch(api_key, {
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
    if (!res.ok) {
      removeTypingModal()
      logErr(
        "System",
        'There is an annomally within the system. Contact the support team or checkback later',
        () => aiAgent(prompt)
      )
      liveStatus(false)
      sendbtn.disabled = false
      return
    }

    const data = await res.json()
    removeTypingModal()
    createMsg('Jarvis', data.message);
    liveStatus(true)
  } catch (error) {
    removeTypingModal()
    logErr("System", `Slow or No internet connection.{${error.message}}`, () => aiAgent(prompt))
    liveStatus(false)
    sendbtn.disabled = false
    console.log(error)
  }
}
