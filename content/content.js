function collectPageStats() {
  const title = document.title;
  const hostname = location.hostname;

  const bodyText = document.body.innerText;
  const words = bodyText.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;

  const readingTimeMin = Math.max(1, Math.ceil(wordCount / 200));

  const headings = document.querySelectorAll('h1, h2, h3');
  const headingsCount = headings.length;

  const links = document.querySelectorAll('a[href]');
  const linksCount = links.length;
  const externalLinksCount = Array.from(links).filter(link => {
    try {
      const url = new URL(link.href);
      return url.hostname !== hostname;
    } catch {
      return false;
    }
  }).length;

  const images = document.querySelectorAll('img');
  const imagesWithoutAlt = Array.from(images).filter(img => {
    const alt = img.getAttribute('alt');
    return !alt || alt.trim() === '';
  }).length;

  return {
    title,
    hostname,
    wordCount,
    readingTimeMin,
    headingsCount,
    linksCount,
    externalLinksCount,
    imagesWithoutAlt
  };
}

function mountWidget() {
  if (document.getElementById('page-lens-host')) return;

  const host = document.createElement('div');
  host.id = 'page-lens-host';
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = `
    :host {
      all: initial;
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 13px;
      color: #1f1f1f;
    }
    .panel {
      width: 280px;
      background: #ffffff;
      border: 1px solid #1f1f1f;
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
      padding: 12px;
    }
    .panel.collapsed {
      width: auto;
      padding: 8px 12px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      font-weight: 600;
      font-size: 14px;
    }
    button {
      cursor: pointer;
      padding: 4px 8px;
      border: 1px solid #ccc;
      border-radius: 4px;
      background: #fff;
      font-size: 12px;
    }
    button:hover {
      background: #f0f0f0;
    }
    .stats {
      margin-bottom: 12px;
      font-size: 12px;
      line-height: 1.6;
    }
    .stats div {
      margin-bottom: 4px;
    }
    .highlight-controls {
      margin-bottom: 12px;
      padding-top: 12px;
      border-top: 1px solid #e0e0e0;
    }
    .highlight-controls label {
      display: block;
      margin-bottom: 6px;
      cursor: pointer;
    }
    .note-section {
      padding-top: 12px;
      border-top: 1px solid #e0e0e0;
    }
    .note-section textarea {
      width: 100%;
      min-height: 60px;
      padding: 6px;
      border: 1px solid #ccc;
      border-radius: 4px;
      font-family: inherit;
      font-size: 12px;
      resize: vertical;
      box-sizing: border-box;
    }
    .note-section button {
      margin-top: 6px;
      width: 100%;
    }
    .status {
      margin-top: 6px;
      font-size: 11px;
      color: #22c55e;
      min-height: 14px;
    }
    .collapsed .stats,
    .collapsed .highlight-controls,
    .collapsed .note-section {
      display: none;
    }
  `;

  shadow.appendChild(style);

  const panel = document.createElement('div');
  panel.className = 'panel';

  const header = document.createElement('div');
  header.className = 'header';
  const title = document.createElement('span');
  title.textContent = '🔍 Page Lens';
  const toggleBtn = document.createElement('button');
  toggleBtn.textContent = 'Свернуть';
  header.appendChild(title);
  header.appendChild(toggleBtn);

  const stats = document.createElement('div');
  stats.className = 'stats';

  const updateStats = () => {
    const data = collectPageStats();
    stats.innerHTML = '';
    stats.appendChild(createStatLine('Слов:', data.wordCount));
    stats.appendChild(createStatLine('Время чтения:', `${data.readingTimeMin} мин`));
    stats.appendChild(createStatLine('Заголовки (H1-H3):', data.headingsCount));
    stats.appendChild(createStatLine('Ссылки:', `${data.linksCount} (внешних: ${data.externalLinksCount})`));
    stats.appendChild(createStatLine('Картинки без alt:', data.imagesWithoutAlt));
  };

  const refreshBtn = document.createElement('button');
  refreshBtn.textContent = '🔄 Обновить';
  refreshBtn.style.marginBottom = '12px';
  refreshBtn.addEventListener('click', updateStats);

  const highlightControls = document.createElement('div');
  highlightControls.className = 'highlight-controls';

  const headingLabel = document.createElement('label');
  const headingCheckbox = document.createElement('input');
  headingCheckbox.type = 'checkbox';
  headingCheckbox.style.marginRight = '6px';
  const headingText = document.createTextNode('Подсветить заголовки (H1-H3)');
  headingLabel.appendChild(headingCheckbox);
  headingLabel.appendChild(headingText);

  const imgLabel = document.createElement('label');
  const imgCheckbox = document.createElement('input');
  imgCheckbox.type = 'checkbox';
  imgCheckbox.style.marginRight = '6px';
  const imgText = document.createTextNode('Показать img без alt');
  imgLabel.appendChild(imgCheckbox);
  imgLabel.appendChild(imgText);

  highlightControls.appendChild(headingLabel);
  highlightControls.appendChild(imgLabel);

  // Заметка
  const noteSection = document.createElement('div');
  noteSection.className = 'note-section';

  const noteTitle = document.createElement('div');
  noteTitle.style.marginBottom = '6px';
  noteTitle.style.fontWeight = '600';
  noteTitle.style.fontSize = '12px';
  noteTitle.textContent = `Заметка для ${location.hostname}`;

  const textarea = document.createElement('textarea');
  textarea.placeholder = 'Введите заметку...';

  const saveBtn = document.createElement('button');
  saveBtn.textContent = 'Сохранить';

  const status = document.createElement('div');
  status.className = 'status';

  noteSection.appendChild(noteTitle);
  noteSection.appendChild(textarea);
  noteSection.appendChild(saveBtn);
  noteSection.appendChild(status);

  panel.appendChild(header);
  panel.appendChild(stats);
  panel.appendChild(refreshBtn);
  panel.appendChild(highlightControls);
  panel.appendChild(noteSection);
  shadow.appendChild(panel);

  toggleBtn.addEventListener('click', () => {
    const isCollapsed = panel.classList.toggle('collapsed');
    toggleBtn.textContent = isCollapsed ? 'Развернуть' : 'Свернуть';
  });

  headingCheckbox.addEventListener('change', (e) => {
    const headings = document.querySelectorAll('h1, h2, h3');
    headings.forEach(h => {
      h.style.outline = e.target.checked ? '2px solid #2563eb' : '';
    });
  });

  imgCheckbox.addEventListener('change', (e) => {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      const alt = img.getAttribute('alt');
      if (!alt || alt.trim() === '') {
        img.style.outline = e.target.checked ? '3px solid #dc2626' : '';
      }
    });
  });

  chrome.runtime.sendMessage({ type: 'GET_DOMAIN_NOTE', payload: { hostname: location.hostname } }, (response) => {
    if (response && response.ok) {
      textarea.value = response.note;
    }
  });

  saveBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({
      type: 'SAVE_DOMAIN_NOTE',
      payload: { hostname: location.hostname, text: textarea.value }
    }, (response) => {
      if (response && response.ok) {
        status.textContent = 'Сохранено';
        setTimeout(() => { status.textContent = ''; }, 2000);
      }
    });
  });

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_STATS') {
      sendResponse({
        ok: true,
        stats: collectPageStats(),
        widgetVisible: !panel.classList.contains('collapsed'),
        headingHighlight: headingCheckbox.checked,
        imgHighlight: imgCheckbox.checked
      });
    }

    if (message.type === 'TOGGLE_WIDGET') {
      const isCollapsed = panel.classList.toggle('collapsed');
      toggleBtn.textContent = isCollapsed ? 'Развернуть' : 'Свернуть';
      sendResponse({ ok: true, visible: !isCollapsed });
    }

    if (message.type === 'SET_HIGHLIGHT') {
      if (message.payload.type === 'headings') {
        headingCheckbox.checked = message.payload.enabled;
        headingCheckbox.dispatchEvent(new Event('change'));
      } else if (message.payload.type === 'images') {
        imgCheckbox.checked = message.payload.enabled;
        imgCheckbox.dispatchEvent(new Event('change'));
      }
      sendResponse({ ok: true });
    }

    if (message.type === 'SYNC_NOTE') {
      textarea.value = message.payload.text || '';
      sendResponse({ ok: true });
    }
  });

  function createStatLine(label, value) {
    const div = document.createElement('div');
    div.textContent = `${label} ${value}`;
    return div;
  }

  updateStats();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountWidget);
} else {
  mountWidget();
}