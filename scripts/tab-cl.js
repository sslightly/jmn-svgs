(function () {
  'use strict';
  const STORAGE_KEY = 'tab_cloak_settings_v1';
  // Capture original page title & favicon so the user can always reset
  const ORIGINAL_TITLE = document.title || 'Untitled';
  const originalIconEl = document.querySelector('link[rel*="icon"]');
  const ORIGINAL_ICON = originalIconEl ? originalIconEl.href : '';
  // Predefined cloak presets
  const PRESETS = [
    {
      id: 'clever',
      label: 'Clever',
      title: 'Clever | Portal',
      icon: 'https://cdn.jsdelivr.net/gh/sslightly/jmn-svgs/assets/clever.ico',
    },
    {
      id: 'google-drive',
      label: 'Google Drive',
      title: 'My Drive - Google Drive',
      icon: 'https://ssl.gstatic.com/images/branding/product/1x/drive_2020q4_32dp.png',
    },
    {
      id: 'google-classroom',
      label: 'Google Classroom',
      title: 'Home - Classroom',
      icon: 'https://ssl.gstatic.com/classroom/favicon.png',
    },
    {
      id: 'google-docs',
      label: 'Google Docs',
      title: 'Untitled document - Google Docs',
      icon: 'https://ssl.gstatic.com/docs/documents/images/kix-favicon7.ico',
    },
    {
      id: 'canvas',
      label: 'Canvas',
      title: 'Dashboard',
      icon: 'https://du11hjcvx0uqb.cloudfront.net/dist/images/favicon-e10d657a73.ico',
    },
    {
      id: 'google',
      label: 'Google Search',
      title: 'Google',
      icon: 'https://www.google.com/favicon.ico',
    },
  ];

  // Apply title and favicon to the document
  function applyTabCloak(title, iconUrl) {
    if (typeof title === 'string' && title.trim() !== '') {
      document.title = title.trim();
    } else {
      document.title = ORIGINAL_TITLE;
    }

    let link = document.querySelector('link[rel*="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'shortcut icon';
      document.head.appendChild(link);
    }

    if (iconUrl && iconUrl.trim() !== '') {
      link.href = iconUrl.trim();
    } else if (ORIGINAL_ICON) {
      link.href = ORIGINAL_ICON;
    } else {
      link.removeAttribute('href');
    }
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function saveSettings(title, iconUrl) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ title: title || '', icon: iconUrl || '' })
      );
    } catch (_) {}
  }

  function clearSettings() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
  }

  // Apply saved cloak immediately on load
  const initial = loadSettings();
  if (initial) {
    applyTabCloak(initial.title, initial.icon);
  }

  function injectUI() {
    if (document.getElementById('tc-widget-root')) return;

    // Scoped CSS so it never clashes with the host page
    const style = document.createElement('style');
    style.id = 'tc-widget-styles';
    style.textContent = `
      #tc-widget-root {
        position: fixed;
        bottom: 18px;
        right: 18px;
        z-index: 2147483640;
        font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      #tc-gear-btn {
        width: 46px;
        height: 46px;
        border-radius: 14px;
        border: 1px solid rgba(148, 163, 184, 0.25);
        background: rgba(15, 23, 42, 0.9);
        backdrop-filter: blur(10px);
        color: #e2e8f0;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: grab;
        touch-action: none;
        user-select: none;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.45);
        transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
      }
      #tc-gear-btn:active {
        cursor: grabbing;
      }
      #tc-gear-btn:hover {
        transform: scale(1.06) rotate(20deg);
        background: rgba(30, 41, 59, 0.95);
        border-color: rgba(6, 182, 212, 0.65);
        color: #22d3ee;
      }
      #tc-overlay {
        position: fixed;
        inset: 0;
        background: transparent;
        pointer-events: none;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        z-index: 2147483641;
      }
      #tc-overlay.tc-open {
        display: flex;
      }
      #tc-modal {
        pointer-events: auto;
        width: 100%;
        max-width: 420px;
        background: #0f172a;
        color: #f1f5f9;
        border: 1px solid rgba(148, 163, 184, 0.2);
        border-radius: 18px;
        padding: 20px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
        backdrop-filter: blur(10px);
      }
      .tc-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 14px;
        cursor: grab;
        touch-action: none;
        user-select: none;
      }
      .tc-header:active {
        cursor: grabbing;
      }
      .tc-title {
        font-size: 16px;
        font-weight: 700;
        margin: 0;
        color: #fff;
      }
      .tc-close {
        background: rgba(30, 41, 59, 0.9);
        border: 1px solid rgba(148, 163, 184, 0.2);
        color: #cbd5e1;
        width: 30px;
        height: 30px;
        border-radius: 9px;
        cursor: pointer;
        font-size: 15px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .tc-close:hover {
        color: #fff;
        background: #334155;
      }
      .tc-label {
        display: block;
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #94a3b8;
        margin: 12px 0 8px;
      }
      .tc-presets {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .tc-preset-btn {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 9px 10px;
        border-radius: 11px;
        background: #1e293b;
        border: 1px solid rgba(148, 163, 184, 0.16);
        color: #e2e8f0;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        text-align: left;
        transition: border-color 0.15s ease, background 0.15s ease;
      }
      .tc-preset-btn:hover {
        background: #273549;
        border-color: rgba(6, 182, 212, 0.6);
      }
      .tc-preset-btn img {
        width: 18px;
        height: 18px;
        border-radius: 4px;
        object-fit: contain;
        flex-shrink: 0;
      }
      .tc-input {
        width: 100%;
        box-sizing: border-box;
        padding: 9px 11px;
        border-radius: 10px;
        border: 1px solid rgba(148, 163, 184, 0.22);
        background: #020617;
        color: #f8fafc;
        font-size: 13px;
        outline: none;
        margin-bottom: 8px;
      }
      .tc-input:focus {
        border-color: #06b6d4;
      }
      .tc-actions {
        display: flex;
        gap: 8px;
        margin-top: 12px;
      }
      .tc-btn-primary {
        flex: 1;
        padding: 9px 12px;
        border-radius: 10px;
        border: none;
        background: #06b6d4;
        color: #020617;
        font-weight: 700;
        font-size: 13px;
        cursor: pointer;
      }
      .tc-btn-primary:hover {
        background: #22d3ee;
      }
      .tc-btn-secondary {
        padding: 9px 12px;
        border-radius: 10px;
        border: 1px solid rgba(148, 163, 184, 0.24);
        background: #1e293b;
        color: #e2e8f0;
        font-weight: 600;
        font-size: 13px;
        cursor: pointer;
      }
      .tc-btn-secondary:hover {
        background: #334155;
      }
      .tc-status {
        margin-top: 10px;
        font-size: 11px;
        color: #34d399;
        min-height: 14px;
      }
      .tc-slider-row {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 8px;
      }
      .tc-slider {
        flex: 1;
        accent-color: #06b6d4;
        cursor: pointer;
      }
      .tc-slider-val {
        font-size: 12px;
        font-weight: 600;
        color: #cbd5e1;
        min-width: 36px;
        text-align: right;
      }
    `;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'tc-widget-root';

    const presetsHtml = PRESETS.map(
      (p) => `
        <button type="button" class="tc-preset-btn" data-preset-id="${p.id}">
          <img src="${p.icon}" alt="${p.label}" loading="lazy" />
          <span>${p.label}</span>
        </button>
      `
    ).join('');

    root.innerHTML = `
      <button id="tc-gear-btn" type="button" title="Tab Cloak Settings" aria-label="Tab Cloak Settings">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c0 .66.26 1.3.73 1.77.47.47 1.11.73 1.77.73H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
      </button>

      <div id="tc-overlay" role="dialog" aria-modal="true" aria-label="Tab Cloak Settings">
        <div id="tc-modal">
          <div class="tc-header">
            <h2 class="tc-title">Tab Cloak Settings</h2>
            <button type="button" class="tc-close" id="tc-close-btn" aria-label="Close">✕</button>
          </div>

          <span class="tc-label">Quick Presets</span>
          <div class="tc-presets">${presetsHtml}</div>

          <span class="tc-label">Custom Tab Name & Icon</span>
          <input id="tc-title-input" class="tc-input" type="text" placeholder="Tab title (e.g. Clever | Portal)" />
          <input id="tc-icon-input" class="tc-input" type="url" placeholder="Favicon URL (https://...)" />

          <span class="tc-label">Popup Transparency</span>
          <div class="tc-slider-row">
            <input id="tc-opacity-slider" class="tc-slider" type="range" min="30" max="100" value="100" />
            <span id="tc-opacity-val" class="tc-slider-val">100%</span>
          </div>

          <div class="tc-actions">
            <button type="button" class="tc-btn-primary" id="tc-save-btn">Apply</button>
            <button type="button" class="tc-btn-secondary" id="tc-reset-btn">Reset</button>
          </div>
          <div id="tc-status" class="tc-status"></div>
        </div>
      </div>
    `;

    document.body.appendChild(root);

    const gearBtn = document.getElementById('tc-gear-btn');
    const overlay = document.getElementById('tc-overlay');
    const modal = document.getElementById('tc-modal');
    const header = modal.querySelector('.tc-header');
    const closeBtn = document.getElementById('tc-close-btn');
    const titleInput = document.getElementById('tc-title-input');
    const iconInput = document.getElementById('tc-icon-input');
    const opacitySlider = document.getElementById('tc-opacity-slider');
    const opacityVal = document.getElementById('tc-opacity-val');
    const saveBtn = document.getElementById('tc-save-btn');
    const resetBtn = document.getElementById('tc-reset-btn');
    const statusEl = document.getElementById('tc-status');

    // Load and apply saved opacity
    const OPACITY_KEY = 'tc_popup_opacity_v1';
    function applyOpacity(percent) {
      const clamped = Math.min(100, Math.max(30, Number(percent) || 100));
      modal.style.opacity = String(clamped / 100);
      opacitySlider.value = String(clamped);
      opacityVal.textContent = `${clamped}%`;
    }
    try {
      const savedOpacity = localStorage.getItem(OPACITY_KEY);
      if (savedOpacity !== null) applyOpacity(savedOpacity);
    } catch (_) {}

    opacitySlider.addEventListener('input', () => {
      applyOpacity(opacitySlider.value);
      try {
        localStorage.setItem(OPACITY_KEY, opacitySlider.value);
      } catch (_) {}
    });

    // Helper to make an element draggable via pointer events
    let gearDragged = false;
    (function makeGearDraggable() {
      let dragging = false;
      let startX = 0, startY = 0, origLeft = 0, origTop = 0;

      gearBtn.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        dragging = true;
        gearDragged = false;
        const rect = root.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        origLeft = rect.left;
        origTop = rect.top;
        root.style.right = 'auto';
        root.style.bottom = 'auto';
        root.style.left = `${origLeft}px`;
        root.style.top = `${origTop}px`;
        gearBtn.setPointerCapture(e.pointerId);
      });

      gearBtn.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) > 4) gearDragged = true;
        const maxX = window.innerWidth - root.offsetWidth;
        const maxY = window.innerHeight - root.offsetHeight;
        root.style.left = `${Math.min(maxX, Math.max(0, origLeft + dx))}px`;
        root.style.top = `${Math.min(maxY, Math.max(0, origTop + dy))}px`;
      });

      gearBtn.addEventListener('pointerup', (e) => {
        if (!dragging) return;
        dragging = false;
        try { gearBtn.releasePointerCapture(e.pointerId); } catch (_) {}
      });
    })();

    (function makeModalDraggable() {
      let dragging = false;
      let startX = 0, startY = 0, origLeft = 0, origTop = 0;

      header.addEventListener('pointerdown', (e) => {
        if (e.target.closest('#tc-close-btn')) return;
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        dragging = true;
        const rect = modal.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        origLeft = rect.left;
        origTop = rect.top;
        modal.style.position = 'fixed';
        modal.style.margin = '0';
        modal.style.left = `${origLeft}px`;
        modal.style.top = `${origTop}px`;
        header.setPointerCapture(e.pointerId);
      });

      header.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const maxX = Math.max(0, window.innerWidth - modal.offsetWidth);
        const maxY = Math.max(0, window.innerHeight - modal.offsetHeight);
        modal.style.left = `${Math.min(maxX, Math.max(0, origLeft + dx))}px`;
        modal.style.top = `${Math.min(maxY, Math.max(0, origTop + dy))}px`;
      });

      header.addEventListener('pointerup', (e) => {
        if (!dragging) return;
        dragging = false;
        try { header.releasePointerCapture(e.pointerId); } catch (_) {}
      });
    })();

    function setStatus(msg) {
      statusEl.textContent = msg;
      clearTimeout(setStatus._timer);
      setStatus._timer = setTimeout(() => {
        statusEl.textContent = '';
      }, 2200);
    }

    function openModal() {
      const saved = loadSettings();
      titleInput.value = saved ? saved.title : document.title;
      iconInput.value = saved ? saved.icon : ORIGINAL_ICON;
      overlay.classList.add('tc-open');
    }

    function closeModal() {
      overlay.classList.remove('tc-open');
    }

    gearBtn.addEventListener('click', () => {
      if (gearDragged) {
        gearDragged = false;
        return;
      }
      if (overlay.classList.contains('tc-open')) {
        closeModal();
      } else {
        openModal();
      }
    });
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('tc-open')) {
        closeModal();
      }
    });

    // Preset click handlers
    root.querySelectorAll('.tc-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = PRESETS.find((p) => p.id === btn.dataset.presetId);
        if (!preset) return;
        titleInput.value = preset.title;
        iconInput.value = preset.icon;
        applyTabCloak(preset.title, preset.icon);
        saveSettings(preset.title, preset.icon);
        setStatus(`Applied "${preset.label}" cloak!`);
      });
    });

    // Save custom values
    saveBtn.addEventListener('click', () => {
      const t = titleInput.value.trim();
      const ic = iconInput.value.trim();
      applyTabCloak(t, ic);
      saveSettings(t, ic);
      setStatus('Saved custom tab cloak!');
    });

    // Reset to original
    resetBtn.addEventListener('click', () => {
      clearSettings();
      titleInput.value = ORIGINAL_TITLE;
      iconInput.value = ORIGINAL_ICON;
      applyTabCloak(ORIGINAL_TITLE, ORIGINAL_ICON);
      setStatus('Reset to original tab.');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectUI);
  } else {
    injectUI();
  }
})();
