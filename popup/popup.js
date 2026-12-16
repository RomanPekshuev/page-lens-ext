async function sendToActiveTab(message) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) throw new Error('Активная вкладка не найдена');
  return await chrome.tabs.sendMessage(tab.id, message);
}

document.addEventListener('DOMContentLoaded', async () => {
  const errorBox = document.getElementById('errorBox');
  const statsContent = document.getElementById('statsContent');
  const notesList = document.getElementById('notesList');

  try {
    const response = await sendToActiveTab({ type: 'GET_STATS' });
    if (response && response.ok) {
      const stats = response.stats;
      statsContent.innerHTML = '';
      statsContent.appendChild(createLine('Слов:', stats.wordCount));
      statsContent.appendChild(createLine('Время чтения:', `${stats.readingTimeMin} мин`));
      statsContent.appendChild(createLine('Заголовки:', stats.headingsCount));
      statsContent.appendChild(createLine('Ссылки:', `${stats.linksCount} (внешних: ${stats.externalLinksCount})`));
      statsContent.appendChild(createLine('Картинки без alt:', stats.imagesWithoutAlt));

      const toggleWidgetBtn = document.getElementById('toggleWidgetBtn');
      toggleWidgetBtn.textContent = response.widgetVisible ? 'Скрыть виджет' : 'Показать виджет';

      const toggleHeadingsBtn = document.getElementById('toggleHeadingsBtn');
      if (response.headingHighlight) toggleHeadingsBtn.classList.add('active');

      const toggleImagesBtn = document.getElementById('toggleImagesBtn');
      if (response.imgHighlight) toggleImagesBtn.classList.add('active');
    }
  } catch (error) {
    errorBox.textContent = 'На этой странице инспектор недоступен (chrome://, edge:// и т.д.)';
    errorBox.classList.remove('hidden');
    document.getElementById('controls').style.display = 'none';
    document.getElementById('statsSection').style.display = 'none';
  }

  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_ALL_NOTES' });
    if (response && response.ok) {
      const notes = response.notes;
      const domains = Object.keys(notes);

      if (domains.length === 0) {
        notesList.innerHTML = '<li style="color: #888;">Нет сохранённых заметок</li>';
      } else {
        notesList.innerHTML = '';
        domains.forEach(domain => {
          const note = notes[domain];
          const li = document.createElement('li');

          const domainDiv = document.createElement('div');
          domainDiv.className = 'note-domain';
          domainDiv.textContent = domain;

          const textDiv = document.createElement('div');
          textDiv.className = 'note-text';
          textDiv.textContent = note.text;

          const actionsDiv = document.createElement('div');
          actionsDiv.className = 'note-actions';

          const openBtn = document.createElement('button');
          openBtn.textContent = 'Открыть';
          openBtn.addEventListener('click', () => {
            chrome.tabs.create({ url: `https://${domain}` });
          });

          const deleteBtn = document.createElement('button');
          deleteBtn.textContent = 'Удалить';
          deleteBtn.addEventListener('click', async () => {
            await chrome.runtime.sendMessage({
              type: 'SAVE_DOMAIN_NOTE',
              payload: { hostname: domain, text: '' }
            });
            try {
              await sendToActiveTab({ type: 'SYNC_NOTE', payload: { text: '' } });
            } catch (e) {}
            await loadNotes();
          });

          actionsDiv.appendChild(openBtn);
          actionsDiv.appendChild(deleteBtn);

          li.appendChild(domainDiv);
          li.appendChild(textDiv);
          li.appendChild(actionsDiv);
          notesList.appendChild(li);
        });
      }
    }
  } catch (error) {
    console.error('Ошибка загрузки заметок:', error);
  }

  document.getElementById('toggleWidgetBtn').addEventListener('click', async () => {
    try {
      const response = await sendToActiveTab({ type: 'TOGGLE_WIDGET' });
      if (response && response.ok) {
        const btn = document.getElementById('toggleWidgetBtn');
        btn.textContent = response.visible ? 'Скрыть виджет' : 'Показать виджет';
      }
    } catch (error) {
      showError();
    }
  });

  document.getElementById('toggleHeadingsBtn').addEventListener('click', async () => {
    try {
      const btn = document.getElementById('toggleHeadingsBtn');
      const isActive = btn.classList.toggle('active');
      await sendToActiveTab({
        type: 'SET_HIGHLIGHT',
        payload: { type: 'headings', enabled: isActive }
      });
    } catch (error) {
      showError();
    }
  });

  document.getElementById('toggleImagesBtn').addEventListener('click', async () => {
    try {
      const btn = document.getElementById('toggleImagesBtn');
      const isActive = btn.classList.toggle('active');
      await sendToActiveTab({
        type: 'SET_HIGHLIGHT',
        payload: { type: 'images', enabled: isActive }
      });
    } catch (error) {
      showError();
    }
  });

  function createLine(label, value) {
    const div = document.createElement('div');
    div.textContent = `${label} ${value}`;
    return div;
  }

  function showError() {
    errorBox.textContent = 'На этой странице инспектор недоступен';
    errorBox.classList.remove('hidden');
  }

  async function loadNotes() {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_ALL_NOTES' });
      if (response && response.ok) {
        const notes = response.notes;
        const domains = Object.keys(notes);

        if (domains.length === 0) {
          notesList.innerHTML = '<li style="color: #888;">Нет сохранённых заметок</li>';
        } else {
          notesList.innerHTML = '';
          domains.forEach(domain => {
            const note = notes[domain];
            const li = document.createElement('li');

            const domainDiv = document.createElement('div');
            domainDiv.className = 'note-domain';
            domainDiv.textContent = domain;

            const textDiv = document.createElement('div');
            textDiv.className = 'note-text';
            textDiv.textContent = note.text;

            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'note-actions';

            const openBtn = document.createElement('button');
            openBtn.textContent = 'Открыть';
            openBtn.addEventListener('click', () => {
              chrome.tabs.create({ url: `https://${domain}` });
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Удалить';
            deleteBtn.addEventListener('click', async () => {
              await chrome.runtime.sendMessage({
                type: 'SAVE_DOMAIN_NOTE',
                payload: { hostname: domain, text: '' }
              });
              try {
                await sendToActiveTab({ type: 'SYNC_NOTE', payload: { text: '' } });
              } catch (e) {}
              await loadNotes();
            });

            actionsDiv.appendChild(openBtn);
            actionsDiv.appendChild(deleteBtn);

            li.appendChild(domainDiv);
            li.appendChild(textDiv);
            li.appendChild(actionsDiv);
            notesList.appendChild(li);
          });
        }
      }
    } catch (error) {
      console.error('Ошибка загрузки заметок:', error);
    }
  }
});