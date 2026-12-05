import "./style.css";

document.querySelector("#app").innerHTML = `
<div class="container">

<h1>ULTRON <span>AI</span></h1>

<p>PERSONAL ASSISTANT</p>

<h2>WELCOME BROKEN BOSS</h2>

<div class="privacy">
CAMERA: LOCKED 🔒
<br>
GALLERY: LOCKED 🔒
</div>

<div id="chat"></div>

<div class="controls">
<input id="message"
placeholder="Talk to ULTRON...">

<button id="send">SEND</button>

<button id="mic">🎙️</button>
</div>

</div>
`;

const chat = document.querySelector("#chat");
const input = document.querySelector("#message");

let history = [];

function addMessage(text, type) {
  const div = document.createElement("div");
  div.className = type;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

async function speak(text) {
  try {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({text})
    });

    if (!response.ok) throw new Error("TTS failed");

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);

    audio.onended = () => URL.revokeObjectURL(url);
    await audio.play();

  } catch {
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "hi-IN";
    speechSynthesis.speak(speech);
  }
}

async function sendMessage() {

  const message = input.value.trim();

  if (!message) return;

  input.value = "";

  addMessage(message, "user");

  history.push({
    role: "user",
    content: message
  });

  try {

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({messages: history})
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI failed");
    }

    addMessage(data.reply, "bot");

    history.push({
      role: "assistant",
      content: data.reply
    });

    speak(data.reply);

  } catch (error) {

    addMessage(error.message, "bot");

  }
}

document.querySelector("#send")
.addEventListener("click", sendMessage);

input.addEventListener("keydown", e => {
  if (e.key === "Enter") sendMessage();
});

document.querySelector("#mic")
.addEventListener("click", () => {

  const Recognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!Recognition) {
    addMessage("Voice recognition unavailable", "bot");
    return;
  }

  const recognition = new Recognition();

  recognition.lang = "ur-PK";

  recognition.onresult = event => {
    input.value =
      event.results[0][0].transcript;

    sendMessage();
  };

  recognition.start();

});
