import { app } from "./firebase-config.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-functions.js";

const functions = getFunctions(app);
const askAssistant = httpsCallable(functions, "askMyTertiaryAI");

const style = document.createElement("style");
style.textContent = `
#mtai-launcher{position:fixed;right:22px;bottom:24px;z-index:9990;border:0;border-radius:999px;background:#1e3a8a;color:#fff;padding:14px 19px;box-shadow:0 8px 28px #0f172a33;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;gap:10px}
#mtai-launcher:hover{background:#1d4ed8}
#mtai-panel{position:fixed;right:22px;bottom:88px;z-index:9991;width:min(380px,calc(100vw - 28px));height:min(570px,calc(100dvh - 120px));background:#fff;border:1px solid #dbe3ef;border-radius:18px;box-shadow:0 18px 55px #0f172a30;display:none;overflow:hidden;font-family:Inter,system-ui,sans-serif;color:#172554}
#mtai-panel.mtai-open{display:flex;flex-direction:column}
#mtai-head{background:#172554;color:#fff;padding:15px 16px;display:flex;align-items:center;justify-content:space-between}
#mtai-head strong{display:block;font-size:14px}#mtai-head small{display:block;color:#cbd5e1;font-size:11px;margin-top:3px}
#mtai-close{background:transparent;border:0;color:#fff;font-size:23px;cursor:pointer}
#mtai-messages{flex:1;overflow:auto;padding:14px;background:#f8fafc;display:flex;flex-direction:column;gap:10px}
.mtai-msg{max-width:88%;padding:10px 12px;border-radius:13px;font-size:13px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
.mtai-bot{align-self:flex-start;background:#fff;border:1px solid #e2e8f0}
.mtai-user{align-self:flex-end;background:#1e3a8a;color:#fff}
#mtai-quick{padding:0 12px 9px;background:#fff;display:flex;gap:6px;flex-wrap:wrap}
#mtai-quick button{border:1px solid #cbd5e1;background:#fff;border-radius:20px;padding:6px 9px;color:#1e3a8a;font-size:11px;cursor:pointer}
#mtai-form{display:flex;gap:8px;padding:11px;border-top:1px solid #e2e8f0;background:#fff}
#mtai-input{min-width:0;flex:1;border:1px solid #cbd5e1;border-radius:11px;padding:11px;font:13px Inter,system-ui,sans-serif;outline-color:#2563eb}
#mtai-send{border:0;border-radius:11px;background:#1e3a8a;color:#fff;padding:0 15px;font-weight:600;cursor:pointer}
#mtai-send:disabled{opacity:.55;cursor:wait}
#mtai-note{font-size:10px;color:#64748b;padding:0 12px 9px;background:#fff}
@media(max-width:480px){#mtai-launcher{right:14px;bottom:16px}#mtai-panel{right:8px;bottom:76px;width:calc(100vw - 16px);height: min(590px,calc(100dvh - 94px))}}
`;
document.head.appendChild(style);

const launcher = document.createElement("button");
launcher.id = "mtai-launcher";
launcher.type = "button";
launcher.setAttribute("aria-label", "Open MyTertiary AI assistant");
launcher.innerHTML = '<span aria-hidden="true">✦</span><span>Ask MyTertiary AI</span>';

const panel = document.createElement("section");
panel.id = "mtai-panel";
panel.setAttribute("aria-label", "MyTertiary AI chat");
panel.innerHTML = `
  <header id="mtai-head"><div><strong>MyTertiary AI</strong><small>Your South African university guide</small></div><button id="mtai-close" type="button" aria-label="Close chat">×</button></header>
  <div id="mtai-messages" aria-live="polite"><div class="mtai-msg mtai-bot">Hello! I'm the MyTertiary AI assistant. Ask me about South African universities, courses, applications or student funding. Please verify important details with the institution.</div></div>
  <div id="mtai-quick"><button type="button">Find a university</button><button type="button">Explain APS</button><button type="button">NSFAS guidance</button></div>
  <form id="mtai-form"><input id="mtai-input" maxlength="1200" autocomplete="off" placeholder="Ask a question..." aria-label="Your question" required><button id="mtai-send" type="submit">Send</button></form>
  <div id="mtai-note">AI can make mistakes. Confirm deadlines and admission rules with official sources.</div>
`;
document.body.append(launcher, panel);

const messagesEl = panel.querySelector("#mtai-messages");
const form = panel.querySelector("#mtai-form");
const input = panel.querySelector("#mtai-input");
const send = panel.querySelector("#mtai-send");
const history = [];

function addMessage(text, role) {
  const bubble = document.createElement("div");
  bubble.className = `mtai-msg ${role === "user" ? "mtai-user" : "mtai-bot"}`;
  bubble.textContent = text;
  messagesEl.appendChild(bubble);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

launcher.addEventListener("click", () => {
  panel.classList.toggle("mtai-open");
  if (panel.classList.contains("mtai-open")) input.focus();
});
panel.querySelector("#mtai-close").addEventListener("click", () => panel.classList.remove("mtai-open"));
panel.querySelectorAll("#mtai-quick button").forEach(button => {
  button.addEventListener("click", () => { input.value = button.textContent; input.focus(); });
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const question = input.value.trim();
  if (!question || send.disabled) return;
  addMessage(question, "user");
  history.push({ role: "user", content: question });
  input.value = "";
  send.disabled = true;
  send.textContent = "...";
  try {
    const response = await askAssistant({ messages: history.slice(-10) });
    const answer = response.data?.reply || "I couldn't generate a response. Please try again.";
    addMessage(answer, "assistant");
    history.push({ role: "assistant", content: answer });
    if (history.length > 10) history.splice(0, history.length - 10);
  } catch (error) {
    console.error("MyTertiary AI error:", error);
    addMessage("The AI assistant is not connected yet. Please try again later.", "assistant");
    history.pop();
  } finally {
    send.disabled = false;
    send.textContent = "Send";
    input.focus();
  }
});
