/* =========================================================
   home.js — главная страница
   1. Загружает course.json.
   2. Рисует объявления.
   3. Рисует кнопки четвертей.
   4. Показывает темы выбранной четверти.

   Для новых тем и четвертей этот файл менять не нужно:
   всё берётся из данных.
   ========================================================= */

// Сюда сохраним загруженное оглавление, чтобы им пользовались все функции
let course = null;

// Запускаем, когда браузер построил HTML страницы
document.addEventListener('DOMContentLoaded', startHomePage);

async function startHomePage() {
  try {
    course = await loadCourse();
  } catch (error) {
    showLoadError(document.getElementById('topics'), error);
    return;
  }

  renderAnnouncements(course.announcements);
  renderQuarterTabs(course.quarters);
  selectQuarter(getStartQuarterId());

  // Объявления и темы появились уже после загрузки страницы, и содержимое сдвинулось.
  // Если в адресе есть якорь (например, #courses), прокручиваем к нему ещё раз.
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) target.scrollIntoView();
  }
}


/* ---------- Объявления ---------- */

function renderAnnouncements(announcements) {
  const section = document.getElementById('notices');
  const list = document.getElementById('notices-list');

  // Нет объявлений — блок остаётся скрытым
  if (!announcements || announcements.length === 0) return;

  // Свежие объявления сверху: сортируем по дате, от новых к старым
  const sorted = announcements.slice().sort(function (a, b) {
    return b.date.localeCompare(a.date);
  });

  list.innerHTML = sorted.map(function (item) {
    const badge = item.isNew ? '<span class="badge">Новое</span>' : '';
    return `
      <li class="notice">
        <div class="notice__meta">
          <time class="notice__date" datetime="${item.date}">${formatDate(item.date)}</time>
          ${badge}
        </div>
        <p class="notice__text">${item.text}</p>
      </li>`;
  }).join('');

  section.hidden = false;
}


/* ---------- Кнопки четвертей ---------- */

function renderQuarterTabs(quarters) {
  const container = document.getElementById('quarter-tabs');

  container.innerHTML = quarters.map(function (quarter) {
    const isCurrent = quarter.id === course.currentQuarter;
    const currentBadge = isCurrent ? '<span class="badge">Сейчас</span>' : '';

    return `
      <button class="quarter-tab" type="button" data-quarter="${quarter.id}" aria-pressed="false">
        <span class="quarter-tab__top">
          <span class="quarter-tab__number">
            <span class="quarter-tab__roman">${toRoman(quarter.id)}</span> четверть
          </span>
          <img class="quarter-tab__icon" src="assets/icons/${quarter.icon}.svg" alt="">
        </span>
        <span class="quarter-tab__title">${quarter.title}</span>
        ${currentBadge}
      </button>`;
  }).join('');

  // Каждой кнопке — обработчик нажатия
  container.querySelectorAll('.quarter-tab').forEach(function (button) {
    button.addEventListener('click', function () {
      selectQuarter(Number(button.dataset.quarter));
    });
  });
}

// Какую четверть открыть сразу:
// из адреса (?quarter=2), иначе текущую (currentQuarter в course.json), иначе первую.
function getStartQuarterId() {
  const params = new URLSearchParams(window.location.search);
  const fromAddress = Number(params.get('quarter'));

  if (findQuarter(course, fromAddress)) return fromAddress;
  if (findQuarter(course, course.currentQuarter)) return course.currentQuarter;
  return course.quarters[0].id;
}

function selectQuarter(quarterId) {
  // Подсвечиваем выбранную кнопку
  document.querySelectorAll('.quarter-tab').forEach(function (button) {
    const isSelected = Number(button.dataset.quarter) === quarterId;
    button.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
  });

  renderTopics(findQuarter(course, quarterId));

  // Запоминаем выбор в адресе страницы (без перезагрузки).
  // Тогда кнопка «Назад» со страницы темы вернёт к этой же четверти.
  history.replaceState(null, '', '?quarter=' + quarterId + window.location.hash);
}


/* ---------- Темы выбранной четверти ---------- */

function renderTopics(quarter) {
  const container = document.getElementById('topics');
  const topics = getQuarterTopics(course, quarter.id);

  let listHTML;
  if (topics.length === 0) {
    listHTML = messageHTML('Темы пока не добавлены', 'Материалы этой четверти появятся позже.');
  } else {
    listHTML = '<ol class="topic-list">' +
      topics.map(function (topic, index) {
        return topicCardHTML(topic, index + 1);
      }).join('') +
      '</ol>';
  }

  container.innerHTML = `
    <div class="topics-head">
      <p class="eyebrow">${toRoman(quarter.id)} четверть · тем: ${topics.length}</p>
      <h3 class="topics-head__title">${quarter.title}</h3>
      <p class="topics-head__text">${quarter.description}</p>
    </div>
    ${listHTML}`;
}

// Карточка одной темы. Готовая тема — ссылка, неготовая — приглушённая карточка «Скоро».
function topicCardHTML(topic, number) {
  const inner = `
    <span class="topic-card__number">${number}</span>
    <span class="topic-card__body">
      <span class="topic-card__title">${topic.title}</span>
      <span class="topic-card__summary">${topic.summary || ''}</span>
    </span>`;

  if (topic.ready) {
    return `
      <li class="topic-list__item">
        <a class="topic-card" href="topic.html?id=${topic.id}">
          ${inner}
          <span class="topic-card__arrow" aria-hidden="true">→</span>
        </a>
      </li>`;
  }

  return `
    <li class="topic-list__item">
      <div class="topic-card topic-card--soon">
        ${inner}
        <span class="badge badge--muted">Скоро</span>
      </div>
    </li>`;
}
