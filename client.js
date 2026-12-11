// dsh-auto-speak v1.1.0 — reads each finished assistant reply aloud with the Mac's
// built-in voice (window.speechSynthesis). Local only: no network calls.
//
// How it knows a reply has finished: while the agent is working, the composer
// shows a "Stop generating" button; when the reply is done it switches back to
// "Send message". We watch for that switch, then read the newest reply.
window.__ModuleLoader__.load({
  id: 'dsh-auto-speak',
  factory() {
    const LOG = (...a) => { try { console.log('[auto-speak]', ...a); } catch (e) {} };

    // Only start once, even if the module is loaded more than once.
    if (window.__autoSpeakStarted) return { apply() {} };
    window.__autoSpeakStarted = true;

    const synth = window.speechSynthesis;
    if (!synth) { LOG('speechSynthesis not available'); return { apply() {} }; }

    // --- helpers -----------------------------------------------------------
    const label = (el) =>
      ((el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title'))) || '').trim();

    const isGenerating = () =>
      Array.from(document.querySelectorAll('button')).some((b) => /stop generating/i.test(label(b)));

    // Candidate selectors for assistant reply bodies, most specific first.
    const REPLY_SELECTORS = [
      '[data-role="assistant"]',
      '[data-message-role="assistant"]',
      '[data-author="assistant"]',
      '.assistant-message',
      '[class*="assistant"] [class*="markdown"]',
      '.markdown-body',
      '[class*="markdown"]',
      '.prose',
    ];

    function lastReplyElement() {
      for (const sel of REPLY_SELECTORS) {
        const all = document.querySelectorAll(sel);
        if (all.length) return all[all.length - 1];
      }
      return null;
    }

    function cleanText(el) {
      const copy = el.cloneNode(true);
      // Drop code, tool output and buttons so only prose is read.
      copy.querySelectorAll(
        'pre, code, button, svg, details, [class*="tool"], [class*="Tool"], [class*="trajectory"]'
      ).forEach((n) => n.remove());
      return (copy.innerText || copy.textContent || '').replace(/\s+/g, ' ').trim();
    }

    function speak(text) {
      synth.cancel();
      if (!text) return;
      // Long replies are split into sentence-sized chunks; Chromium can stall
      // on one very long utterance.
      const parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text];
      let chunk = '';
      const chunks = [];
      for (const p of parts) {
        if ((chunk + p).length > 220) { if (chunk) chunks.push(chunk); chunk = p; }
        else chunk += p;
      }
      if (chunk) chunks.push(chunk);
      for (const c of chunks) synth.speak(new SpeechSynthesisUtterance(c.trim()));
    }

    let lastSpoken = '';
    let wasGenerating = isGenerating();

    function onFinished() {
      const el = lastReplyElement();
      if (!el) { LOG('no reply element found'); return; }
      const text = cleanText(el);
      if (!text || text === lastSpoken) return;
      lastSpoken = text;
      LOG('speaking', text.length, 'chars');
      speak(text);
    }

    // --- watch for "Stop generating" -> "Send message" ---------------------
    let timer = null;
    const observer = new MutationObserver(() => {
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        const now = isGenerating();
        if (now && !wasGenerating) synth.cancel();           // new turn started
        if (!now && wasGenerating) setTimeout(onFinished, 400); // turn finished
        wasGenerating = now;
      }, 250);
    });
    observer.observe(document.body, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ['aria-label', 'title', 'disabled'],
    });

    // --- stop talking when the user sends a message or starts recording ----
    document.addEventListener('click', (e) => {
      const b = e.target && e.target.closest && e.target.closest('button');
      if (b && /send message|record|voice|microphone|dictat/i.test(label(b))) synth.cancel();
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.tagName === 'TEXTAREA') synth.cancel();
    }, true);

    LOG('started');
    return { inject: ['slots'], apply() {} };
  },
});
