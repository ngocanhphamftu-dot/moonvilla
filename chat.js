/**
 * Moon Villa C27 — Chat Widget (frontend)
 *
 * Gọi Cloudflare Worker endpoint (cấu hình ở CHAT_CONFIG.workerUrl).
 * Khi workerUrl trống hoặc localhost không có worker chạy:
 *   → widget vẫn hiển thị nhưng trả về tin nhắn demo + redirect hotline/Zalo.
 *
 * Lưu history trong sessionStorage key "moonvilla.chat.history" (xóa khi đóng tab).
 */

(() => {
  'use strict';

  // ============================================================
  // CONFIG — paste Worker URL sau khi deploy (bước 2 trong admin guide)
  // ============================================================
  const CHAT_CONFIG = {
    // Production: 'https://moon-villa-chat.moonvilla.workers.dev/chat'
    // Local dev:   'http://127.0.0.1:8787/chat' (cần chạy `cd worker && npx wrangler dev`)
    // Để trống '' → demo mode (widget hoạt động, trả message hướng dẫn hotline)
    workerUrl: 'https://moon-villa-chat.moonvilla.workers.dev/chat',
    maxHistoryTurns: 6,
    storageKey: 'moonvilla.chat.history',
  };

  // ============================================================
  // DOM refs
  // ============================================================
  const widget    = document.getElementById('chat-widget');
  const openBtn   = document.getElementById('chat-open');
  const closeBtn  = document.getElementById('chat-close');
  const body      = document.getElementById('chat-body');
  const form      = document.getElementById('chat-form');
  const input     = document.getElementById('chat-input');
  const chipsWrap = document.getElementById('chat-chips');

  if (!widget || !openBtn || !closeBtn || !body || !form || !input) {
    console.warn('[chat] missing DOM elements, aborting init');
    return;
  }

  // ============================================================
  // State
  // ============================================================
  const state = {
    history: [],      // [{role, content}]
    isBusy: false,
    hasSentAny: false,
  };

  // ============================================================
  // Persistence (sessionStorage)
  // ============================================================
  const loadHistory = () => {
    try {
      const raw = sessionStorage.getItem(CHAT_CONFIG.storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  };
  const saveHistory = () => {
    try {
      sessionStorage.setItem(CHAT_CONFIG.storageKey, JSON.stringify(state.history));
    } catch { /* ignore quota */ }
  };

  // ============================================================
  // UI helpers
  // ============================================================
  const scrollToBottom = () => {
    requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; });
  };

  const escapeHTML = (s) =>
    s.replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));

  // Turn phone numbers + URLs into links within bot replies
  const linkify = (text) => {
    return escapeHTML(text)
      .replace(/\b(0\d{2,3}[\s.]?\d{3}[\s.]?\d{3,4})\b/g, '<a href="tel:$1">$1</a>')
      // URL regex: match http/https rồi strip trailing punctuation không phải URL.
      // Lý do: khi AI viết "(https://maps.app.goo.gl/abc)" hoặc "... https://foo.com."
      // thì `)` và `.` không được tính là một phần của URL.
      .replace(/\bhttps?:\/\/[^\s<]+/g, (match) => {
        // Strip các ký tự đuôi không valid cho URL
        const trailing = match.match(/[).,;:!?'"\]]+$/);
        let url = match;
        let tail = '';
        if (trailing) {
          url = match.slice(0, -trailing[0].length);
          tail = trailing[0];
        }
        return `<a href="${url}" target="_blank" rel="noopener">${url}</a>${tail}`;
      });
  };

  const appendMessage = (role, content, { isError = false } = {}) => {
    // Xóa intro khi có tin nhắn đầu tiên
    if (!state.hasSentAny) {
      const intro = body.querySelector('.chat-widget__intro');
      if (intro) intro.remove();
      state.hasSentAny = true;
    }
    const el = document.createElement('div');
    el.className = `chat-msg chat-msg--${role}`;
    if (isError) el.classList.add('chat-msg--error');
    el.innerHTML = role === 'bot' ? linkify(content) : escapeHTML(content);
    body.appendChild(el);
    scrollToBottom();
    return el;
  };

  const showTyping = () => {
    const el = document.createElement('div');
    el.className = 'chat-typing';
    el.id = 'chat-typing-indicator';
    el.innerHTML = '<span></span><span></span><span></span>';
    body.appendChild(el);
    scrollToBottom();
    return el;
  };
  const hideTyping = () => {
    const el = document.getElementById('chat-typing-indicator');
    if (el) el.remove();
  };

  const setBusy = (busy) => {
    state.isBusy = busy;
    input.disabled = busy;
    form.querySelector('.chat-widget__send').disabled = busy;
  };

  // ============================================================
  // Open / close
  // ============================================================
  const openChat = () => {
    widget.classList.add('is-open');
    widget.setAttribute('aria-hidden', 'false');
    document.body.classList.add('chat-open');
    setTimeout(() => input.focus(), 350);
  };
  const closeChat = () => {
    widget.classList.remove('is-open');
    widget.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('chat-open');
    openBtn.focus();
  };

  openBtn.addEventListener('click', openChat);
  closeBtn.addEventListener('click', closeChat);

  // ESC to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && widget.classList.contains('is-open')) closeChat();
  });

  // ============================================================
  // Quick-reply chips
  // ============================================================
  if (chipsWrap) {
    chipsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.chat-chip');
      if (!btn) return;
      const q = btn.dataset.q || btn.textContent.trim();
      sendMessage(q);
    });
  }

  // ============================================================
  // Restore history on init
  // ============================================================
  const restoreHistory = () => {
    const saved = loadHistory();
    if (!saved.length) return;
    // Remove intro (có tin nhắn cũ)
    const intro = body.querySelector('.chat-widget__intro');
    if (intro) intro.remove();
    state.hasSentAny = true;
    state.history = saved;
    saved.forEach((m) => {
      appendMessage(m.role === 'assistant' ? 'bot' : 'user', m.content);
    });
  };
  restoreHistory();

  // ============================================================
  // Send to Worker
  // ============================================================
  // Helper: sleep/wait
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Demo reply khi workerUrl chưa cấu hình
  const demoReply = 'Chatbot AI đang ở chế độ demo (chủ villa chưa cấu hình Worker). Anh/chị vui lòng gọi hotline 0962 090 938 hoặc nhắn Zalo để được hỗ trợ ngay ạ.';

  // Stream reply từ Worker SSE. Gọi `onDelta(text)` mỗi khi có token mới.
  // Trả về full text sau khi stream đóng. Throw nếu HTTP lỗi.
  const streamFromWorker = async (messages, onDelta) => {
    if (!CHAT_CONFIG.workerUrl) {
      // Demo mode — fake stream từng chunk nhỏ
      await wait(400);
      for (const ch of demoReply.match(/.{1,4}/g) || []) {
        onDelta(ch);
        await wait(18);
      }
      return demoReply;
    }

    const res = await fetch(CHAT_CONFIG.workerUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'text/event-stream',
      },
      body: JSON.stringify({ messages, stream: true }),
    });
    if (!res.ok || !res.body) {
      throw new Error(`HTTP ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop() || '';
      for (const evt of events) {
        const line = evt.trim();
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload) continue;
        try {
          const parsed = JSON.parse(payload);
          if (parsed.delta) {
            fullText += parsed.delta;
            onDelta(parsed.delta);
          } else if (parsed.error) {
            throw new Error(parsed.error);
          }
          // parsed.done → ignore, just wait for stream close
        } catch (e) {
          // swallow JSON parse errors — keepalive/partial lines
        }
      }
    }
    return fullText;
  };

  // Strip marker [[NEXT]] → newline đôi (streaming không dùng multi-bubble,
  // gộp thành 1 bubble cho đơn giản + nhanh hơn).
  const normalizeStreamText = (text) =>
    (text || '').replace(/\s*\[\[NEXT\]\]\s*/gi, '\n\n').trim();

  async function sendMessage(text) {
    const trimmed = (text || '').trim();
    if (!trimmed || state.isBusy) return;

    appendMessage('user', trimmed);
    state.history.push({ role: 'user', content: trimmed });
    if (state.history.length > CHAT_CONFIG.maxHistoryTurns * 2) {
      state.history = state.history.slice(-CHAT_CONFIG.maxHistoryTurns * 2);
    }
    saveHistory();

    input.value = '';
    setBusy(true);
    showTyping();

    // Tạo bubble rỗng — sẽ được fill dần khi token arrive
    let bubbleEl = null;
    let typingHidden = false;
    let accumulated = '';

    const onDelta = (delta) => {
      if (!typingHidden) {
        hideTyping();
        typingHidden = true;
        bubbleEl = appendMessage('bot', '');
      }
      accumulated += delta;
      // Re-render bubble với linkify mỗi lần update (chi phí rẻ cho reply ngắn)
      bubbleEl.innerHTML = linkify(normalizeStreamText(accumulated));
      scrollToBottom();
    };

    try {
      const fullText = await streamFromWorker(state.history, onDelta);
      const finalText = normalizeStreamText(fullText) ||
        'Mình chưa có câu trả lời cho câu hỏi này. Anh/chị vui lòng liên hệ hotline 0962 090 938 ạ.';

      // Nếu stream không trả delta nào (edge case) → hiện fallback
      if (!bubbleEl) {
        hideTyping();
        appendMessage('bot', finalText);
      } else {
        bubbleEl.innerHTML = linkify(finalText);
      }

      state.history.push({ role: 'assistant', content: finalText });
      saveHistory();
    } catch (err) {
      hideTyping();
      console.error('[chat] error:', err);
      if (bubbleEl) bubbleEl.remove();
      appendMessage(
        'bot',
        'Xin lỗi, mình đang gặp trục trặc kết nối. Anh/chị vui lòng thử lại sau ít phút hoặc gọi hotline 0962 090 938 để được hỗ trợ ngay ạ.',
        { isError: true },
      );
    } finally {
      setBusy(false);
      input.focus();
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage(input.value);
  });

  // Debug: ?chat=open → tự mở widget qua JS
  // Debug: ?chat=click → simulate click lên button để verify click handler hoạt động
  const chatDebug = new URLSearchParams(location.search).get('chat');
  if (chatDebug === 'open') {
    setTimeout(openChat, 100);
  } else if (chatDebug === 'click') {
    setTimeout(() => openBtn.click(), 1000);
  }
})();
