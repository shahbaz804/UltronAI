import "./style.css";

const app = document.querySelector("#app");
app.innerHTML = `
  <main class="shell">
    <header class="topbar">
      <div class="brandmark">U</div>
      <div><div class="brand">ULTRON<span>AI</span></div><div class="subbrand">PERSONAL INTELLIGENCE</div></div>
      <div class="status"><i></i> ONLINE UI</div>
    </header>
    <section class="hero">
      <div class="eyebrow">SYSTEM INITIALIZED</div>
      <h1>WELCOME BACK,<br><span>BROKEN BOSS.</span></h1>
      <p>Your assistant is ready. Ask a question to begin.</p>
    </section>
    <section class="privacy" aria-label="Privacy status">
      <div class="lock">⌑</div><div><strong>PRIVACY MODE</strong><small>Camera and gallery are not requested or used by this app.</small></div>
      <span class="locked">LOCKED</span>
    </section>
    <section class="chatpanel">
      <div class="panelhead"><div><strong>ULTRON AI CHAT</strong><small>Private session · API-backed</small></div><button id="clear" class="ghost" type="button">CLEAR</button></div>
      <div id="chat" role="log" aria-live="polite">
        <div class="message bot"><div class="who">ULTRON AI</div>Greetings, BROKEN BOSS. I’m online. How can I help you today?</div>
      </div>
      <div class="composer">
        <textarea id="message" rows="1" maxlength="4000" placeholder="Message ULTRON AI…" aria-label="Message"></textarea>
        <button id="mic" class="iconbtn" type="button" aria-label="Voice input" title="Voice input">🎙</button>
        <button id="send" class="send" type="button">SEND <span>↗</span></button>
      </div>
      <div class="footnote">Never enter passwords, API keys, or sensitive personal information.</div>
    </section>
    <footer><span>ULTRON AI <b>v2.0</b></span><span>BUILT FOR BROKEN BOSS</span></footer>
  </main>`;

const chat = document.querySelector("#chat");
const input = document.querySelector("#message");
const send = document.querySelector("#send");
let history = [];
let busy = false;

function addMessage(text, type) {
  const el = document.createElement("div");
  el.className = `message ${type}`;
  const who = document.createElement("div");
  who.className = "who";
  who.textContent = type === "user" ? "YOU" : "ULTRON AI";
  const body = document.createElement("div");
  body.textContent = text;
  el.append(who, body);
  chat.appendChild(el);
  chat.scrollTop = chat.scrollHeight;
  return el;
}

async function speak(text) {
  try {
    const response = await fetch("/api/tts", {
      method: "POST", headers: {"Content-Type": "application/json"},
      body: JSON.stringify({text})
    });
    if (!response.ok) throw new Error("Voice service unavailable");
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.onended = () => URL.revokeObjectURL(url);
    audio.onerror = () => URL.revokeObjectURL(url);
    await audio.play();
  } catch {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = /[\u0600-\u06FF]/.test(text) ? "ur-PK" : "en-US";
      window.speechSynthesis.speak(utterance);
    }
  }
}

async function sendMessage() {
  const message = input.value.trim();
  if (!message || busy) return;
  input.value = "";
  input.style.height = "auto";
  addMessage(message, "user");
  history.push({role:"user", content:message});
  busy = true;
  send.disabled = true;
  send.innerHTML = "THINKING <span>…</span>";
  const pending = addMessage("Processing your request…", "bot");
  pending.classList.add("pending");
  try {
    const response = await fetch("/api/chat", {
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify({messages:history})
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    if (typeof data.reply !== "string") throw new Error("The AI returned an invalid response.");
    pending.remove();
    addMessage(data.reply, "bot");
    history.push({role:"assistant", content:data.reply});
    history = history.slice(-20);
    speak(data.reply);
  } catch (err) {
    pending.remove();
    addMessage(`Connection error: ${err.message}. Check your deployment and API environment variables.`, "bot");
  } finally {
    busy = false;
    send.disabled = false;
    send.innerHTML = 'SEND <span>↗</span>';
    input.focus();
  }
}

send.addEventListener("click", sendMessage);
input.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 130)}px`;
});
document.querySelector("#clear").addEventListener("click", () => {
  history = [];
  chat.innerHTML = "";
  addMessage("Session cleared. Greetings, BROKEN BOSS. What shall we do next?", "bot");
});
document.querySelector("#mic").addEventListener("click", () => {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { addMessage("Voice input is not supported by this browser. You can type your message instead.", "bot"); return; }
  const recognition = new Recognition();
  recognition.lang = "ur-PK";
  recognition.onresult = e => { input.value = e.results[0][0].transcript; input.dispatchEvent(new Event("input")); sendMessage(); };
  recognition.onerror = () => addMessage("Voice input could not start. Check browser microphone permission.", "bot");
  recognition.start();
});
