const STORAGE_KEY = 'jamai_chats';

const $ = (sel) => document.querySelector(sel);

const state = {
  chats: loadChats(),
  activeChatId: null,
  models: [],
  defaultModel: 'gpt-4o-mini',
  isStreaming: false,
};

const els = {
  chatList: $('#chatList'),
  emptyChats: $('#emptyChats'),
  welcome: $('#welcome'),
  messages: $('#messages'),
  messageInput: $('#messageInput'),
  btnSend: $('#btnSend'),
  btnNewChat: $('#btnNewChat'),
  btnNewChatTop: $('#btnNewChatTop'),
  modelSelect: $('#modelSelect'),
  sidebar: $('#sidebar'),
  sidebarToggle: $('#sidebarToggle'),
};

function loadChats() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveChats() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.chats));
}

function getActiveChat() {
  return state.chats.find((c) => c.id === state.activeChatId);
}

function createChat() {
  const chat = {
    id: crypto.randomUUID(),
    title: 'گفتگوی جدید',
    messages: [],
    model: state.defaultModel,
    createdAt: Date.now(),
  };
  state.chats.unshift(chat);
  state.activeChatId = chat.id;
  saveChats();
  renderChatList();
  renderMessages();
  return chat;
}

function renderChatList() {
  els.chatList.innerHTML = '';
  const hasChats = state.chats.length > 0;
  els.emptyChats.classList.toggle('hidden', hasChats);

  state.chats.forEach((chat) => {
    const li = document.createElement('li');
    li.textContent = chat.title;
    li.classList.toggle('active', chat.id === state.activeChatId);
    li.addEventListener('click', () => {
      state.activeChatId = chat.id;
      els.modelSelect.value = chat.model;
      renderChatList();
      renderMessages();
      closeSidebar();
    });
    els.chatList.appendChild(li);
  });
}

function renderMessages() {
  const chat = getActiveChat();
  if (!chat || chat.messages.length === 0) {
    els.welcome.hidden = false;
    els.messages.hidden = true;
    els.messages.innerHTML = '';
    return;
  }

  els.welcome.hidden = true;
  els.messages.hidden = false;
  els.messages.innerHTML = '';

  chat.messages.forEach((msg) => {
    els.messages.appendChild(createMessageEl(msg.role, msg.content));
  });

  scrollToBottom();
}

function createMessageEl(role, content) {
  const div = document.createElement('div');
  div.className = `message ${role}`;

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = role === 'user' ? 'ش' : 'J';

  const body = document.createElement('div');
  body.className = 'message-content';
  body.textContent = content;

  div.appendChild(avatar);
  div.appendChild(body);
  return div;
}

function scrollToBottom() {
  const area = $('#chatArea');
  area.scrollTop = area.scrollHeight;
}

async function loadModels() {
  try {
    const res = await fetch('/api/models');
    const data = await res.json();
    state.models = data.models;
    state.defaultModel = data.default;

    els.modelSelect.innerHTML = '';
    if (state.models.length === 0) {
      els.modelSelect.innerHTML = '<option>مدلی در دسترس نیست</option>';
      return;
    }

    state.models.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.name;
      if (m.id === state.defaultModel) opt.selected = true;
      els.modelSelect.appendChild(opt);
    });
  } catch {
    els.modelSelect.innerHTML = '<option>خطا در بارگذاری</option>';
  }
}

async function sendMessage() {
  const text = els.messageInput.value.trim();
  if (!text || state.isStreaming) return;

  let chat = getActiveChat();
  if (!chat) chat = createChat();

  chat.messages.push({ role: 'user', content: text });
  if (chat.messages.length === 1) {
    chat.title = text.slice(0, 40) + (text.length > 40 ? '...' : '');
  }
  chat.model = els.modelSelect.value;
  saveChats();
  renderChatList();
  renderMessages();

  els.messageInput.value = '';
  els.messageInput.style.height = 'auto';
  updateSendButton();

  state.isStreaming = true;
  els.btnSend.disabled = true;

  const assistantEl = createMessageEl('assistant', '');
  assistantEl.querySelector('.message-content').classList.add('typing');
  els.messages.appendChild(assistantEl);
  scrollToBottom();

  const contentEl = assistantEl.querySelector('.message-content');
  let fullContent = '';

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: chat.model,
        messages: chat.messages,
        stream: true,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'خطای سرور');
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') continue;

        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            fullContent += delta;
            contentEl.textContent = fullContent;
            scrollToBottom();
          }
        } catch { /* skip malformed chunks */ }
      }
    }

    contentEl.classList.remove('typing');
    chat.messages.push({ role: 'assistant', content: fullContent });
    saveChats();
  } catch (err) {
    contentEl.classList.remove('typing');
    contentEl.textContent = `خطا: ${err.message}`;
  } finally {
    state.isStreaming = false;
    updateSendButton();
  }
}

function updateSendButton() {
  els.btnSend.disabled = !els.messageInput.value.trim() || state.isStreaming;
}

function closeSidebar() {
  els.sidebar.classList.remove('open');
}

function init() {
  loadModels();
  renderChatList();
  renderMessages();

  els.btnNewChat.addEventListener('click', () => {
    state.activeChatId = null;
    renderChatList();
    renderMessages();
    els.messageInput.focus();
    closeSidebar();
  });

  els.btnNewChatTop.addEventListener('click', () => els.btnNewChat.click());

  els.btnSend.addEventListener('click', sendMessage);

  els.messageInput.addEventListener('input', () => {
    els.messageInput.style.height = 'auto';
    els.messageInput.style.height = Math.min(els.messageInput.scrollHeight, 200) + 'px';
    updateSendButton();
  });

  els.messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  els.sidebarToggle.addEventListener('click', () => {
    els.sidebar.classList.toggle('open');
  });
}

init();
