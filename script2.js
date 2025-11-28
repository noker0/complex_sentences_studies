/* script.js
   Логика: прокрутка, AOS, тесты (3 блока), подсчёт и рекомендации.
   Сохраняет весь исходный контент, добавляет функционал.
*/

/* Инициализация анимаций */
AOS.init({ delay: 300, duration: 800, once: true });

/* ---------- Плавная прокрутка по кнопке "Начать обучение" ---------- */
document.getElementById('start-learning').addEventListener('click', function () {
    const content = document.getElementById('content');
    if (!content) return;
    content.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // небольшая подсветка
    const wrapper = content.querySelector('.content-wrapper');
    wrapper.classList.add('fade-in-up');
    setTimeout(() => wrapper.classList.remove('fade-in-up'), 1200);
});

/* ---------- Открыть тест секцию ---------- */
document.getElementById('start-test').addEventListener('click', function () {
    const testSection = document.getElementById('test-section');
    testSection.classList.remove('hidden');
    testSection.setAttribute('aria-hidden', 'false');
    testSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // показать первый блок
    showBlock(1);
});

/* ---------- Утилита: показать конкретный блок теста ---------- */
function showBlock(n) {
    // скрыть все
    document.querySelectorAll('.test-part').forEach(el => el.classList.add('hidden'));
    document.getElementById('test' + n).classList.remove('hidden');
    document.getElementById('test' + n).scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- Блок 1 — ответы на вопросы (оценка по критериям) ---------- */
document.getElementById('check-test1').addEventListener('click', function () {
    const answers = document.querySelectorAll('#test1 .free-answer');
    // простой автомат: оцениваем полноту ответа по длине + ключевые слова
    let score = 0;
    answers.forEach((ta, idx) => {
        const text = (ta.value || '').trim().toLowerCase();
        let got = 0;
        if (text.length > 60) got = 1; // развёрнутый ответ — 1
        // дополнительные простые проверки ключевых слов для каждого вопроса
        if (idx === 0 && /запят|раздел/.test(text)) got = Math.max(got, 1);
        if (idx === 1 && /изъясн|определит|котор/.test(text)) got = Math.max(got, 1);
        if (idx === 2 && /логическ|ударен|усилен/.test(text)) got = Math.max(got, 1);
        if (idx === 3 && /однород|несколько|перечисл/.test(text)) got = Math.max(got, 1);
        if (idx === 4 && /огранич|поясн|определит/.test(text)) got = Math.max(got, 1);
        if (idx === 5 && /союз|где|котор|что/.test(text)) got = Math.max(got, 1);
        score += got;   
    });
    // max 6 баллов
    window._testProgress = window._testProgress || {};
    window._testProgress.block1 = score;
    document.getElementById('feedback1').innerText = `Вы набрали ${score}/6 в блоке 1.`;
    // перейти к блоку 2
    setTimeout(() => { showBlock(2); }, 900);
});

/* ---------- Блок 2 — выбор вариантов (кликовые варианты) ---------- */
/* делегируем клики для .option внутри блока test2 */
document.getElementById('test2').addEventListener('click', function (e) {
    if (!e.target.classList.contains('option')) return;
    const container = e.target.closest('.question');
    // только один выбор в вопросе
    container.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
    e.target.classList.add('selected');
});

document.getElementById('check-test2').addEventListener('click', function () {
    const questions = document.querySelectorAll('#test2 .question');
    let score = 0;
    questions.forEach(q => {
        const chosen = q.querySelector('.option.selected');
        // пометим правильность
        q.querySelectorAll('.option').forEach(o => o.classList.remove('correct', 'wrong'));
        if (chosen) {
            if (chosen.dataset.correct === 'true') {
                score++;
                chosen.classList.add('correct');
            } else {
                chosen.classList.add('wrong');
                // показать правильный
                const right = q.querySelector('.option[data-correct="true"]');
                if (right) right.classList.add('correct');
            }
        } else {
            // если не выбран — подсветить правильный
            const right = q.querySelector('.option[data-correct="true"]');
            if (right) right.classList.add('correct');
        }
    });
    window._testProgress = window._testProgress || {};
    window._testProgress.block2 = score;
    document.getElementById('feedback2').innerText = `Вы набрали ${score}/${questions.length} в блоке 2. Правильные ответы отмечены.`;
    // перейти к блоку 3
    setTimeout(() => { showBlock(3); }, 900);
});

/* ---------- Блок 3 — исправление текстов (ручная проверка) ---------- */
document.getElementById('check-test3').addEventListener('click', function () {
    // эталоны (несколько допустимых форматов)
    const refs = [
        [
            "Когда наступила весна, все птицы вернулись домой. Я знаю, что ты любишь природу и понимаешь, как важно её беречь.",
            "Когда наступила весна, все птицы вернулись домой. Я знаю, что ты любишь природу, и понимаешь, как важно её беречь."
        ],
        [
            "Он сказал, что что-то случилось раньше, чем мы думали.",
            "Он сказал, что что-то случилось раньше, чем мы думали."
        ],
        [
            "Тот, кто пришёл первым, получил подарок, который был главным призом.",
            "Тот, кто пришёл первым, получил подарок, который был главным призом."
        ]
    ];

    const user1 = (document.getElementById('fix1').value || "").trim();
    const user2 = (document.getElementById('fix2').value || "").trim();
    const user3 = (document.getElementById('fix3').value || "").trim();

    // функция нормализации: убираем лишние пробелы и приводим к одному регистру для сравнения
    function norm(s) { return (s || "").replace(/\s+/g, ' ').replace(/\s,/, ',').trim().toLowerCase(); }

    let points = 0;
    // 3 задания — по 1 баллу за каждое; +1 бонус если все три идеальны
    if (refs[0].some(r => norm(r) === norm(user1))) points++;
    if (refs[1].some(r => norm(r) === norm(user2))) points++;
    if (refs[2].some(r => norm(r) === norm(user3))) points++;

    // если хотя бы два частично совпадают по ключевым запятым — даём полбалла (но округлим вниз)
    // простая дополнительная проверка: наличие ключевых запятых
    function checkKeys(u, keys) {
        let cnt = 0;
        keys.forEach(k => { if (u.indexOf(k) !== -1) cnt++; });
        return cnt;
    }
    // если баллов меньше 3 - даём частичную оценку
    if (points < 3) {
        const k1 = checkKeys(user1, ['весна,', 'я знаю,', 'понимаешь,']);
        const k2 = checkKeys(user2, ['раньше, чем']);
        const k3 = checkKeys(user3, ['тот, кто', 'подарок, который']);
        // если много ключевых — добавим +1 (не больше разрешённого)
        const bonus = (k1>=2 ? 1:0) + (k2>=1 ? 1:0) + (k3>=1 ? 1:0);
        // простая корректировка: суммарно не более 3
        points = Math.min(3, points + (bonus>0 ? 1:0));
    }

    window._testProgress = window._testProgress || {};
    window._testProgress.block3 = points;

    document.getElementById('feedback3').innerText = `Вы набрали ${points}/3 в блоке 3.`;
    // показать кнопку результатов
    document.getElementById('showResults').classList.remove('hidden');
});

/* ---------- Показ результатов и рекомендации ---------- */
document.getElementById('showResults').addEventListener('click', function () {
    const p = window._testProgress || {};
    const b1 = p.block1 || 0; // max 6
    const b2 = p.block2 || 0; // max 8
    const b3 = p.block3 || 0; // max 3
    const total = b1 + b2 + b3; // max 17

    // обновляем счёт
    document.getElementById('finalScore').innerText = `${total}/17`;

    // рекомендации
    const rec = document.getElementById('recommendations');
    const scoreText = document.getElementById('scoreText');
    rec.innerHTML = '';

    if (total >= 15) {
        scoreText.innerText = 'Отлично! Ты отлично знаешь СПП и можешь разбирать сложные конструкции.';
        rec.innerHTML = `<ul>
            <li>Разбирайся с примерами из классики: ищи разные типы придаточных в одном предложении.</li>
            <li>Попробуй писать короткие тексты и сама выделять придаточные части.</li>
            <li>Развивай навык: объясняй свои решения другому — это закрепляет правило.</li>
        </ul>`;
    } else if (total >= 10) {
        scoreText.innerText = 'Хорошо: базовые правила знаешь, надо потренироваться на редких случаях.';
        rec.innerHTML = `<ul>
            <li>Повтори составные союзы и случаи с логическим ударением.</li>
            <li>Разбери 10 предложений с однородными придаточными — поставь все знаки.</li>
            <li>Обрати внимание на придаточные в середине главной: тренируйся выделять их.</li>
        </ul>`;
    } else {
        scoreText.innerText = 'Нужно подтянуть знания по СПП — начни с основ и практики.';
        rec.innerHTML = `<ul>
            <li>Учебная программа: выучи список союзов, научись находить границу придаточной части.</li>
            <li>Делай простые упражнения — выделяй союз и ставь запятую.</li>
            <li>Используй разбор предложений из учебника и сверяй с ответами.</li>
        </ul>`;
    }

    // детальная разбивка
    const details = document.createElement('div');
    details.style.marginTop = '0.6rem';
    details.innerHTML = `<strong>Блоки:</strong> 1) ${b1}/6, 2) ${b2}/8, 3) ${b3}/3.`;
    rec.appendChild(details);

    // показать результаты
    document.getElementById('results').classList.remove('hidden');
    document.getElementById('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ---------- Перезапуск теста ---------- */
document.getElementById('restart').addEventListener('click', function () {
    // сброс значений
    window._testProgress = {};
    // очистка полей
    document.querySelectorAll('.free-answer, textarea').forEach(el => el.value = '');
    document.querySelectorAll('.option').forEach(o => o.classList.remove('selected','correct','wrong'));
    document.getElementById('feedback1').innerText = '';
    document.getElementById('feedback2').innerText = '';
    document.getElementById('feedback3').innerText = '';
    document.getElementById('results').classList.add('hidden');
    document.getElementById('showResults').classList.add('hidden');
    // показать первый блок
    showBlock(1);
    // прокрутка к тестам
    document.getElementById('test-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ---------- UX: выбор для вопросов с .option (делегирование глобально) ---------- */
document.addEventListener('click', function (e) {
    if (e.target.classList && e.target.classList.contains('option')) {
        const q = e.target.closest('.question');
        q.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
        e.target.classList.add('selected');
    }
});

/* ---------- Инициализация: при загрузке прячем тест-секцию ---------- */
document.addEventListener('DOMContentLoaded', function () {
    // тест секция скрыта до нажатия "ПРОВЕРЬ СЕБЯ"
    document.getElementById('test-section').classList.add('hidden');
    // скрываем результаты и кнопку "показать результаты"
    document.getElementById('results').classList.add('hidden');
    document.getElementById('showResults').classList.add('hidden');
});
