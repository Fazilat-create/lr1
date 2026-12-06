/* =========================================================
   data.js — загрузка данных и общие функции
   Подключается на обеих страницах ПЕРВЫМ.

   Это единственный файл, который знает, ОТКУДА берутся
   данные. Сейчас — из JSON-файлов в папке data/.
   Если позже понадобится внешний API (например, mockapi.io),
   менять придётся только этот файл: остальные скрипты
   просто вызывают loadCourse() и loadTopic().
   ========================================================= */

// Пути к данным (относительные — так они работают и на GitHub Pages)
const COURSE_FILE = 'data/course.json';
const TOPICS_FOLDER = 'data/topics/';


/* ---------- Загрузка ---------- */

// Загружает любой JSON-файл и возвращает его содержимое как объект.
async function loadJSON(path) {
  const response = await fetch(path);

  // response.ok === false, если файл не найден (ошибка 404) и т. п.
  if (!response.ok) {
    throw new Error('Не удалось загрузить файл ' + path + ' (код ' + response.status + ')');
  }

  // Если в JSON есть ошибка (например, лишняя запятая), здесь тоже будет исключение
  return response.json();
}

// Оглавление учебника: четверти, темы, объявления
function loadCourse() {
  return loadJSON(COURSE_FILE);
}

// Содержание одной темы: теория, практика, домашнее задание (понадобится на этапе 3)
function loadTopic(topicId) {
  return loadJSON(TOPICS_FOLDER + topicId + '.json');
}


/* ---------- Поиск в данных ---------- */

function findQuarter(course, quarterId) {
  return course.quarters.find(function (quarter) {
    return quarter.id === quarterId;
  });
}

function findTopic(course, topicId) {
  return course.topics.find(function (topic) {
    return topic.id === topicId;
  });
}

// Все темы четверти — в том порядке, в котором они записаны в course.json
function getQuarterTopics(course, quarterId) {
  return course.topics.filter(function (topic) {
    return topic.quarter === quarterId;
  });
}


/* ---------- Мелкие помощники для отображения ---------- */

// 1 → «I», 2 → «II» … Номер четверти в JSON хранится обычным числом.
function toRoman(number) {
  const romans = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
  return romans[number] || String(number);
}

// «2026-11-09» → «09.11.2026»
function formatDate(isoDate) {
  const parts = isoDate.split('-');
  return parts[2] + '.' + parts[1] + '.' + parts[0];
}

// Готовая разметка блока-сообщения (используется для ошибок и пустых списков)
function messageHTML(title, text, extraClass) {
  return `
    <div class="message ${extraClass || ''}">
      <p class="message__title">${title}</p>
      <p class="message__text">${text}</p>
    </div>`;
}

// Показывает понятную ошибку, если данные не загрузились.
function showLoadError(container, error) {
  console.error(error);  // подробности — в консоли браузера (F12)

  let hint;
  if (window.location.protocol === 'file:') {
    // Самая частая причина: сайт открыт двойным щелчком по файлу
    hint = 'Сайт открыт как файл с диска, а в таком режиме браузер не разрешает загружать JSON. ' +
           'Откройте проект через Live Server в VS Code — или по ссылке на GitHub Pages.';
  } else {
    hint = 'Проверьте, что файл существует и в нём нет ошибок (например, пропущенной запятой). ' +
           'Подробности — в консоли браузера: клавиша F12, вкладка Console.';
  }

  container.innerHTML = messageHTML('Не удалось загрузить материалы', hint, 'message--error');
}
