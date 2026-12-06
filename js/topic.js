/* =========================================================
   topic.js — страница темы
   Одна страница topic.html показывает любую тему.
   Какую именно — скрипт узнаёт из адреса:
   topic.html?id=q1-sets  →  тема с id "q1-sets".

   Этап 2: навигация (хлебные крошки, заголовок,
   предыдущая/следующая тема).
   Этап 3: здесь появятся теория, практика и домашнее задание.
   ========================================================= */

document.addEventListener('DOMContentLoaded', startTopicPage);

async function startTopicPage() {
  const page = document.getElementById('topic-page');

  // 1. Берём id темы из адреса
  const params = new URLSearchParams(window.location.search);
  const topicId = params.get('id');

  // 2. Загружаем оглавление: из него узнаём название темы, её четверть и соседей
  let course;
  try {
    course = await loadCourse();
  } catch (error) {
    showLoadError(page, error);
    return;
  }

  // 3. Ищем тему. Если её нет или она ещё не готова — показываем сообщение.
  const topic = findTopic(course, topicId);

  if (!topic) {
    page.innerHTML = messageHTML(
      'Тема не найдена',
      'Возможно, в ссылке опечатка. <a href="index.html#courses">Вернуться к списку тем</a>'
    );
    return;
  }

  if (!topic.ready) {
    page.innerHTML = messageHTML(
      'Тема «' + topic.title + '» пока готовится',
      'Материалы скоро появятся. <a href="index.html?quarter=' + topic.quarter + '#courses">Вернуться к темам четверти</a>'
    );
    return;
  }

  // 4. Всё в порядке — рисуем страницу
  const quarter = findQuarter(course, topic.quarter);
  const quarterTopics = getQuarterTopics(course, topic.quarter);
  const numberInQuarter = quarterTopics.indexOf(topic) + 1;

  document.title = topic.title + ' · Вероятность и статистика';

  page.innerHTML =
    breadcrumbsHTML(quarter, topic) +
    topicHeadHTML(quarter, topic, numberInQuarter, quarterTopics.length) +
    `<section class="stage-note">
       Здесь будут разделы темы: «Теория», «Практика» и «Домашнее задание».
       Их добавим на этапе 3.
     </section>` +
    pagerHTML(course, topic);
}


/* ---------- Части страницы ---------- */

// Главная / I четверть / Название темы
function breadcrumbsHTML(quarter, topic) {
  return `
    <nav class="breadcrumbs" aria-label="Вы находитесь здесь">
      <a href="index.html">Главная</a>
      <span aria-hidden="true">/</span>
      <a href="index.html?quarter=${quarter.id}#courses">${toRoman(quarter.id)} четверть</a>
      <span aria-hidden="true">/</span>
      <span class="breadcrumbs__current" aria-current="page">${topic.title}</span>
    </nav>`;
}

function topicHeadHTML(quarter, topic, number, total) {
  return `
    <header class="page-head">
      <p class="eyebrow">${toRoman(quarter.id)} четверть · тема ${number} из ${total}</p>
      <h1 class="page-head__title">${topic.title}</h1>
      <p class="page-head__lead">${topic.summary || ''}</p>
    </header>`;
}

// Ссылки на предыдущую и следующую ГОТОВУЮ тему (по порядку в course.json)
function pagerHTML(course, topic) {
  const readyTopics = course.topics.filter(function (item) {
    return item.ready;
  });
  const position = readyTopics.indexOf(topic);
  const previous = readyTopics[position - 1];
  const next = readyTopics[position + 1];

  let html = '<nav class="pager" aria-label="Другие темы">';

  if (previous) {
    html += `
      <a class="pager__link" href="topic.html?id=${previous.id}">
        <span class="pager__label">← Предыдущая тема</span>
        <span class="pager__title">${previous.title}</span>
      </a>`;
  }

  if (next) {
    html += `
      <a class="pager__link pager__link--next" href="topic.html?id=${next.id}">
        <span class="pager__label">Следующая тема →</span>
        <span class="pager__title">${next.title}</span>
      </a>`;
  }

  html += '</nav>';
  return html;
}
