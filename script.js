'use strict';

const $ = (query, root = document) => root.querySelector(query);
const $$ = (query, root = document) => [...root.querySelectorAll(query)];
const icon = name => '<svg class="icon i-' + name + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const currency = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const money = value => currency.format(value) + ' ₽';
const countries = { jp: 'Япония', kr: 'Корея', cn: 'Китай' };
const flag = key => '<img alt="" src="assets/' + key + '.svg">' + countries[key];

// Демонстрационные примеры. Цена в рублях включает доставку до указанного города.
const cars = [
  { id: 'harrier', name: 'Toyota Harrier', country: 'jp', year: 2021, distance: 42000, engine: '2.0 л', fuel: 'Бензин', price: 2680000, city: 'Владивосток', days: 32,
    info: 'Для семьи искали кроссовер со светлым кузовом и небольшим пробегом. На аукционе в Японии выбрали Harrier с панорамной крышей.' },
  { id: 'k5', name: 'Kia K5', country: 'kr', year: 2022, distance: 28500, engine: '2.0 л', fuel: 'Бензин', price: 2240000, city: 'Хабаровск', days: 27,
    info: 'Покупателю был важен родной окрас. Проверили страховую историю, замерили толщину покрытия и согласовали выкуп после видеоосмотра.' },
  { id: 'zeekr', name: 'Zeekr 001', country: 'cn', year: 2023, distance: 12600, engine: '100 кВт·ч', fuel: 'Электро', price: 3980000, city: 'Москва', days: 39,
    info: 'Нашли полноприводную версию с большим аккумулятором. До покупки запросили диагностику батареи и проверили зарядные порты.' },
  { id: 'm4', name: 'BMW M4 Competition', country: 'kr', year: 2022, distance: 18700, engine: '3.0 л', fuel: 'Бензин', price: 8670000, city: 'Владивосток', days: 29,
    info: 'Подобрали серебристое купе с заводской комплектацией. Перед выкупом проверили историю обслуживания и состояние тормозных дисков.' },
  { id: 'mazda', name: 'Mazda CX-5', country: 'jp', year: 2021, distance: 31900, engine: '2.5 л', fuel: 'Бензин', price: 2410000, city: 'Иркутск', days: 36,
    info: 'Искали семейный кроссовер с полным приводом и подогревом сидений. Сверили комплектацию по аукционному листу и отправили фото салона покупателю.' }
];
const carById = id => cars.find(car => car.id === id);
const slides = ['m4','harrier','zeekr'];
const mileage = car => currency.format(car.distance) + ' км';
const technical = car => [car.engine,car.fuel,mileage(car)].join(' · ');
const imageClass = car => car.id === 'm4' ? 'panorama' : '';

function menuState(open) {
  $('#nav').classList.toggle('open', open);
  $('#menu').setAttribute('aria-expanded', open);
  $('#menu').setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
$('#menu').addEventListener('click', () => menuState(!$('#nav').classList.contains('open')));
document.addEventListener('click', event => {
  if (!event.target.closest('#menu')) menuState(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#nav').classList.contains('open')) {
    menuState(false);
    $('#menu').focus();
  }
});
matchMedia('(max-width: 1030px)').addEventListener('change', () => menuState(false));

let slide = 0;
function moveSlide(direction) {
  slide = (slide + direction + slides.length) % slides.length;
  $$('.scene').forEach((el,i) => {
    el.classList.toggle('current', i === slide);
    el.setAttribute('aria-hidden', i !== slide);
  });
  const car = carById(slides[slide]);
  $('#featured').dataset.car = car.id;
  $('#featured span').textContent = car.name;
  $('#current').textContent = String(slide+1).padStart(2,'0');
  $('.counter').style.setProperty('--offset', (slide*100) + '%');
}
$$('[data-shift]').forEach(button => button.addEventListener('click', () => moveSlide(Number(button.dataset.shift))));

function onSwipe(area, change) {
  let start;
  area.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  area.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy)*1.6) change(dx < 0 ? 1 : -1);
    start = null;
  }, {passive:true});
}
onSwipe($('.hero'), moveSlide);

let country = 'all';
let expanded = false;
function showCars() {
  const available = cars.filter(car => country === 'all' || car.country === country);
  const items = expanded ? available : available.slice(0,3);
  $('#cars').innerHTML = items.map((car,i) => `
    <button class="card" type="button" style="--n:${i % 3}" data-car="${car.id}" aria-label="Подробнее о ${car.name}, ${car.year}, ${money(car.price)}">
      <span class="card-image">
        <img class="${imageClass(car)}" src="assets/${car.id}.webp" loading="lazy" alt="${car.name}">
        <span class="tag">${flag(car.country)}</span>
      </span>
      <span class="card-body">
        <span class="card-heading"><strong>${car.name}</strong><small>${car.year}</small></span>
        <span class="meta">${technical(car)}</span>
        <span class="card-bottom"><b>${money(car.price)}</b><span class="round">${icon('arrow-up-right')}</span></span>
      </span>
    </button>`).join('');
  $('#more').hidden = available.length <= 3;
  $('#more').setAttribute('aria-expanded', expanded);
  $('#more span').textContent = expanded ? 'Свернуть' : 'Показать ещё';
}
$$('[data-filter]').forEach(button => button.addEventListener('click', () => {
  if (country === button.dataset.filter) return;
  country = button.dataset.filter;
  expanded = false;
  $$('[data-filter]').forEach(tab => tab.setAttribute('aria-pressed', tab === button));
  showCars();
}));
$('#more').addEventListener('click', () => {
  expanded = !expanded;
  showCars();
  if (!expanded) $('#works').scrollIntoView();
  else $$('.card')[3].scrollIntoView({block:'nearest'});
});
showCars();

const detail = $('#details');
let selected;
function showCar(id) {
  const car = selected = carById(id);
  const image = $('#car-image');
  image.src = 'assets/' + car.id + '.webp';
  image.alt = car.name;
  image.className = imageClass(car);
  $('.detail-meta').innerHTML = flag(car.country) + ' · ' + car.year + ' г.';
  $('#car-title').textContent = car.name;
  $('#car-info').textContent = car.info;
  const specs = [
    ['Пробег',mileage(car)], [car.fuel === 'Электро'?'Батарея':'Двигатель',car.engine+' · '+car.fuel],
    ['Город выдачи',car.city], ['Срок поставки',car.days+' дн.'], ['Под ключ',money(car.price)]
  ];
  $('#specs').innerHTML = specs.map(([key,value]) => '<div><dt>'+key+'</dt><dd>'+value+'</dd></div>').join('');
  detail.showModal();
  detail.scrollTop = 0;
}
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-car]');
  if (trigger) showCar(trigger.dataset.car);
});
$$('dialog').forEach(dialog => {
  $('.close',dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});

// Условные параметры демоверсии, без обращения к сервисам курсов и таможни.
const demo = { freight: { jp: 115000, kr: 135000, cn: 165000 }, rate: 0.28, fixed: 45000, service: 65000 };
let estimateText = '';
function calculate() {
  const slider = $('#price');
  const city = $('#city');
  const origin = $('[name=origin]:checked').value;
  const base = slider.valueAsNumber;
  const logistics = demo.freight[origin] + Number(city.value);
  const customs = Math.round(base * demo.rate) + demo.fixed;
  const total = base + logistics + customs + demo.service;
  slider.style.setProperty('--pos', ((base-slider.min)/(slider.max-slider.min)*100) + '%');
  slider.setAttribute('aria-valuetext',money(base));
  for (const [id,value] of Object.entries({value:base,base,logistics,customs,fee:demo.service,total})) {
    $('#'+id).textContent = money(value);
  }
  estimateText = countries[origin] + ' → ' + city.selectedOptions[0].textContent + '. Цена авто ' +
    money(base) + '. Примерно ' + money(total) + ' под ключ.';
}
$('.parameters').addEventListener('input', calculate);
$('.parameters').addEventListener('change', calculate);
calculate();

const reviews = [
  ['Алексей','Toyota Harrier · Владивосток','По аукционным листам сам мало что понимал. Мне на двух примерах показали, где косметика, а где уже серьёзный ремонт. Третью машину решили брать.'],
  ['Мария','Kia K5 · Хабаровск','Попросила снять салон при дневном свете и показать все царапины крупно. На выдаче уже знала, куда смотреть. Машина пришла ровно такая, как на видео.'],
  ['Дмитрий','Zeekr 001 · Москва','Первый раз покупал электромобиль. Ребята прислали отчёт по батарее, а перед отправкой в Москву ещё и помогли подобрать зарядку.'],
  ['Ирина','Mazda CX-5 · Иркутск','Понравилось, что в самом начале расписали расходы до Иркутска. Когда машина приехала в порт, сразу получила фотографии и дату отправки автовоза.'],
  ['Максим','BMW M4 Competition · Владивосток','Долго искал именно серебристую M4 без тюнинга. Перед покупкой созвонились прямо из сервиса, мне показали кузов и днище. Это помогло решиться.']
];
let reviewIndex = 0;
function moveReviews(change) {
  reviewIndex = (reviewIndex + change + reviews.length) % reviews.length;
  $('.reviews').innerHTML = [0,1,2].map(n => {
    const [name,info,body] = reviews[(reviewIndex+n)%reviews.length];
    return `<article class="review" style="--n:${n}">
      <div class="stars" role="img" aria-label="5 из 5">${icon('star').repeat(5)}</div>
      <p>${body}</p><div class="reviewer"><b>${name}</b><span>${info}</span></div>
    </article>`;
  }).join('');
}
$$('[data-review]').forEach(button => button.addEventListener('click', () => moveReviews(Number(button.dataset.review))));
moveReviews(0);
onSwipe($('.reviews'), moveReviews);


// Демо-режим. Вкладка хранит последнюю заявку, сетевых запросов при сохранении нет.
const application = $('#application');
const storageKey = 'gt-import-demo-lead';
let latest = null;
try { latest = JSON.parse(sessionStorage.getItem(storageKey)); } catch {}
function errorFor(input, message) {
  input.setAttribute('aria-invalid', Boolean(message));
  input.nextElementSibling.textContent = message;
}
function makeForm(container, context = '') {
  container.replaceChildren($('#lead').content.cloneNode(true));
  const form = $('form',container);
  const title = $('h3',form);
  if (container === $('#modal')) title.id = 'application-title';
  const name = form.elements.name;
  const phone = form.elements.phone;
  const done = $('.done',container);
  const summary = $('.summary', form);
  summary.hidden = !context;
  summary.textContent = context;
  const previous = $('.view-last',form);
  if (container === $('#inline')) {
    previous.hidden = !latest;
    previous.onclick = () => showSaved(latest, true);
  }
  for (const input of [name,phone]) {
    const id = container.id + '-' + input.name + '-error';
    input.nextElementSibling.id = id;
    input.setAttribute('aria-describedby',id);
    input.addEventListener('input', () => errorFor(input,''));
  }
  phone.addEventListener('blur', () => {
    const digits = phone.value.replace(/\D/g,'');
    if (/^([78])?\d{10}$/.test(digits) && /^\+?[\d()\s-]+$/.test(phone.value.trim())) {
      phone.value = digits.slice(-10).replace(/(\d{3})(\d{3})(\d{2})(\d{2})/,'+7 ($1) $2-$3-$4');
    }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const digits = phone.value.replace(/\D/g,'');
    errorFor(name, /\p{L}/u.test(name.value.trim()) ? '' : 'Укажите ваше имя');
    const valid = /^([78])?\d{10}$/.test(digits) && /^\+?[\d()\s-]+$/.test(phone.value.trim());
    errorFor(phone, valid ? '' : 'Введите номер из 10 цифр после +7');
    const invalid = $('[aria-invalid=true]',form);
    if (invalid) {
      invalid.focus();
      return;
    }
    const lead = { name:name.value.trim(), phone:'+7'+digits.slice(-10), comment:form.elements.comment.value.trim(),
      context, date:new Date().toISOString() };
    let saved = false;
    latest = lead;
    try {
      sessionStorage.setItem(storageKey,JSON.stringify(lead));
      saved = true;
    } catch { /* При запрете хранилища доступен переход к черновику. */ }
    showSaved(lead, saved);
    if (container === $('#modal')) {
      if (!$('#inline .done').hidden) makeForm($('#inline'));
      $('#inline .view-last').hidden = !saved;
    }
  });
  function showSaved(lead,saved) {
    const draft = ['Здравствуйте! Интересует подбор автомобиля.',lead.context,lead.comment,lead.name+', '+lead.phone].filter(Boolean).join('\n');
    const heading = $('h3',done);
    heading.textContent = saved ? 'Заявка сохранена' : 'Заявка подготовлена';
    $('p',done).textContent = (saved ? 'Демо-заявка сохранена в этой вкладке. ' : 'Браузер запретил сохранение. ') +
      'Чтобы менеджер её получил, откройте Telegram и отправьте подготовленное сообщение.';
    $('a',done).href = 'https://t.me/gt_import?text=' + encodeURIComponent(draft);
    const draftText = $('.draft textarea',done);
    draftText.value = draft;
    draftText.onfocus = () => draftText.select();
    const remove = $('.remove',done);
    remove.hidden = !saved;
    remove.onclick = () => {
      if (latest?.date === lead.date) {
        try { sessionStorage.removeItem(storageKey); } catch {}
        latest = null;
        $('#inline .view-last').hidden = true;
      }
      remove.textContent = 'Удалено из браузера';
      remove.disabled = true;
      heading.textContent = 'Заявка удалена';
      $('p',done).textContent = 'В этой вкладке больше нет сохранённой копии заявки.';
      $('a',done).removeAttribute('href');
      $('a',done).hidden = true;
      $('.draft',done).remove();
      form.reset();
    };
    form.hidden = true;
    done.hidden = false;
    if (container === $('#modal')) {
      title.removeAttribute('id');
      heading.id = 'application-title';
      application.scrollTop = 0;
    }
    heading.focus({preventScroll:true});
  }
  $('.again',done).addEventListener('click', () => {
    makeForm(container);
    $('input',container).focus();
  });
}
makeForm($('#inline'));
function requestCar(context = '') {
  makeForm($('#modal'),context);
  application.showModal();
  application.scrollTop = 0;
}
$$('[data-apply]').forEach(button => button.addEventListener('click', () => {
  requestCar(button.dataset.apply === 'calc' ? estimateText : '');
}));
$('#similar').addEventListener('click', () => {
  detail.close();
  requestCar('Интересует автомобиль как в примере — ' + selected.name + ', ' + selected.year + ' г., ' + countries[selected.country] + '.');
});
application.addEventListener('close', () => $('#modal').replaceChildren());

