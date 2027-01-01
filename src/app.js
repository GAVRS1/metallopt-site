import {articlePath,articlesMarkup,applySeo,sitemapMarkup,privacyMarkup,cookieSettingsMarkup} from './site-pages.js?v=audit-270101';
import {lookupCity} from './city-location.js?v=aa162b052c8a';
import {mapMarkup,mountMap} from './delivery-map.js?v=aa162b052c8a';
import {mountForms} from './forms.js?v=aa162b052c8a';
import {heroMarkup,mountHero} from './hero.js?v=aa162b052c8a';
import {catalogPage,cartPage,mountCatalog,updateCartBadges,addFromDetail,cartItems,clearCart} from './catalog.js?v=audit-270101';
import sections from './sections.js?v=aa162b052c8a';
import {mountMotion,toggleAccordion} from './motion.js?v=aa162b052c8a';
import icons from './icons.js?v=aa162b052c8a';
const icon=name=>icons[name]||'';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storage={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}},remove(k){try{localStorage.removeItem(k)}catch{}}};
function consent(){try{const c=JSON.parse(storage.get('metall-consent-v3'));return c?.expires>Date.now()?c:null}catch{return null}}
const counterId = 114248640;
const gaId = 'G-6YWC2B7GHP';
let googleStarted = false;
let lastGooglePath = '';
function trackGooglePage(path) {
  if (!consent()?.googleAnalytics || lastGooglePath === path) return;
  if (!googleStarted) {
    googleStarted = true;
    window.dataLayer ||= [];
    window.gtag ||= function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', gaId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + gaId;
    document.head.append(script);
  }
  window.gtag('event', 'page_view', {
    send_to: gaId,
    page_location: path,
    page_title: document.title
  });
  lastGooglePath = path;
}
let analyticsStarted = false;
let lastTrackedPath = '';
function trackPage() {
  if (!consent()?.preferences) return;
  const path = location.origin + location.pathname;
  if (!analyticsStarted) {
    analyticsStarted = true;
    window.ym = window.ym || function(){ (window.ym.a ||= []).push(arguments); };
    window.ym.l = Date.now();
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + counterId;
    document.head.append(script);
    window.ym(counterId, 'init', {defer:true, webvisor:false, clickmap:false, trackLinks:false});
  }
  trackGooglePage(path);
  if (path !== lastTrackedPath) {
    window.ym(counterId, 'hit', path);
    lastTrackedPath = path;
  }
}
if(!consent()?.preferences)storage.remove('metall-city');
let currentCity=consent()?.preferences?storage.get('metall-city')||'':'',manualCity=!!currentCity,opener,observer;
const dialog=$('#site-dialog'),main=$('main');
const form=()=>$('#form-template').innerHTML;
const requestButton='<button class="button" data-request>Оставить заявку</button>';
const emptyCatalog=()=>`<div class="empty-catalog"><h2>Каталог</h2><p>Товары пока не добавлены.</p>${requestButton}</div>`;
const serviceNames=['Резка металла','Гибка металла','Шлифовальные работы','Сварочные работы'];
const section=k=>(sections[k]||'').replaceAll('__FORM__',form());
const hero=heroMarkup;
let disposeHero=()=>{},disposeMap=()=>{};
const serviceCards=[["01-rolling", "Вальцовка металла", "Вальцуем листы и профили, изготавливаем обечайки, цилиндры и дуги по заданному радиусу"], ["02-bending", "Гибка металла", "Гнём листовой металл по размерам и чертежам, изготавливаем уголки, короба и другие детали"], ["03-fabrication", "Изготовление металлоизделий на заказ", "Изготавливаем детали и конструкции по чертежам с согласованием материала и размеров"], ["04-machining", "Механическая обработка металла", "Выполняем сверление, расточку и зенкерование, обрабатываем поверхности по заданным размерам"], ["05-coating", "Нанесение защитных покрытий", "Подготавливаем поверхность и наносим защитное покрытие с учётом материала и условий эксплуатации"], ["06-cnc", "Обработка на станках с ЧПУ", "Выполняем фрезерные и токарные работы, сверлим отверстия, обрабатываем пазы и контуры по чертежам"]];
const services=()=>`<section id="services" class="our-services shell"><header class="our-services__heading"><h2>Услуги металлообработки</h2><button class="button" data-request>Обсудить задачу</button></header><div class="our-services__grid">${serviceCards.map(([key,title,copy])=>`<article class="service-card"><div class="service-card__icon"><img class="service-light" src="/assets/service-icons/light/${key}.gif" width="96" height="96" alt="" loading="lazy"><img class="service-dark" src="/assets/service-icons/dark/${key}.gif" width="96" height="96" alt="" loading="lazy"></div><div><h3>${title}</h3><p>${copy}</p><button class="service-card__request" data-request data-request-service="${esc(title)}">Оставить заявку</button></div></article>`).join('')}</div></section>`;
const about=()=>section('main-about').replace('<section ', '<section id="about" ');
const geography=mapMarkup;
const reviews=()=>section('reviews').replace('<section ', '<section id="reviews" ');
const faq=()=>section('faq');
const consultation=(id='contact')=>section('consultation').replace('<section ', '<section id="'+id+'" ');
const page=(title,body)=>`<section class="page-heading shell"><a href="/">Главная</a><span> / </span><span>${esc(title)}</span><h1>${esc(title)}</h1></section>${body}`;
const homeInfo=()=>`<section class="home-info shell"><article id="delivery"><h2>Доставка</h2><p>Согласуем адрес, объём груза и сроки доставки. Способ перевозки подбирается под размеры и вес заказа.</p></article><article id="payment"><h2>Оплата</h2><p>Стоимость и условия оплаты согласуем перед оформлением заказа и зафиксируем в счёте.</p></article></section>`;
const sectionRoute=path=>path.replace(/\/$/,'')==='/reviews'?'contact':path.startsWith('/services')?'services':({'/about':'about','/contact':'contact','/delivery-and-payment':'geography','/payment':'contact'})[path.replace(/\/$/,'')];
function scrollSection(id){requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'}));}
function render(){queueMicrotask(trackPage);const destination=sectionRoute(location.pathname);if(destination)history.replaceState({},'','/#'+destination);disposeHero();disposeMap();const path=location.pathname.replace(/\/$/,'')||'/';dialog.close();if(path==='/')main.innerHTML=hero()+services()+geography()+articlesMarkup()+about()+consultation();else if(path.startsWith('/catalog')){const initial=main.querySelector('[data-initial-catalog]');if(initial)initial.removeAttribute('data-initial-catalog');else main.innerHTML=catalogPage();}else if(path==='/cart')main.innerHTML=cartPage();else if(path==='/articles'||path.startsWith('/articles/')){if(!main.querySelector('.reading,.article-index')){location.reload();return;}}else if(path==='/privacy')main.innerHTML=page('Политика конфиденциальности',privacyMarkup());else if(path==='/sitemap')main.innerHTML=page('Карта сайта',sitemapMarkup());else if(path==='/thanks')main.innerHTML=page('Спасибо за обращение',`<section class="shell section"><h2>Заявка отправлена</h2><p>Мы получили ваше сообщение</p><a class="button" href="/">На главную</a></section>`);else main.innerHTML=page('Страница не найдена','<section class="shell section"><a class="button" href="/">На главную</a></section>');init();disposeHero=mountHero();disposeMap=mountMap();if(!path.startsWith('/catalog/item/'))applySeo(path);if(location.hash)scrollSection(decodeURIComponent(location.hash.slice(1)));}
function navigate(href){const url=new URL(href,location.origin);const id=sectionRoute(url.pathname)||url.hash.slice(1);if(url.hash&&url.pathname===location.pathname&&!sectionRoute(url.pathname)&&location.pathname!=='/'){history.pushState({},'',url.pathname+url.hash);dialog.close();scrollSection(url.hash.slice(1));return;}if(id){const onHome=location.pathname==='/';history.pushState({},'','/#'+id);dialog.close();if(!onHome)render();else scrollSection(id);return;}history.pushState({},'',href);render();window.scrollTo({top:0,behavior:'instant'});}
function modal(title,body){opener=document.activeElement;dialog.innerHTML=`<button class="dialog-close" aria-label="Закрыть окно">${icon('x')}</button><h2 tabindex="-1" autofocus>${esc(title)}</h2>${body}`;dialog.setAttribute('aria-label',title);if(!dialog.open)dialog.showModal();dialog.querySelector('h2').focus({preventScroll:true});initForms(dialog);$$('[data-icon]',dialog).forEach(e=>e.innerHTML=icon(e.dataset.icon));}
function applyCity(value){currentCity=value;$$('[data-city-label]').forEach(x=>x.textContent=value||'Выбрать город');$$('input[name=city]').forEach(x=>{if(!x.dataset.edited)x.value=value;});}
const cities=['Москва','Санкт-Петербург','Сочи','Астрахань','Казань','Екатеринбург','Новосибирск','Нижний Новгород','Самара','Краснодар','Челябинск','Ростов-на-Дону','Красноярск','Уфа','Пермь','Тюмень','Воронеж','Омск','Хабаровск','Владивосток'];
function cityModal(){modal('Город для заявки',`<input id="city-query" type="search" aria-label="Город" placeholder="Москва" maxlength="80" autocomplete="address-level2"><div class="city-grid"></div>`);const draw=q=>{const value=q.trim().replace(/\s+/g,' ');const found=cities.filter(x=>x.toLowerCase().replaceAll('ё','е').includes(value.toLowerCase().replaceAll('ё','е')));$('.city-grid',dialog).innerHTML=found.map(x=>`<button data-city="${esc(x)}">${esc(x)}</button>`).join('')+(value&&!cities.some(x=>x.toLowerCase()===value.toLowerCase())?`<button data-city="${esc(value)}">Выбрать «${esc(value)}»</button>`:'');};draw('');$('#city-query').oninput=e=>draw(e.target.value);}
async function detectCity(){const city=await lookupCity();if(city&&!manualCity)applyCity(city);}
function initForms(root){mountForms(root,()=>currentCity,cartItems,clearCart);}
function blankContent(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];let node;
 while(node=walker.nextNode()){
  const el=node.parentElement;if(!node.textContent.trim()||el.closest('form,button,svg,script,.blank-copy,.product-hero,.delivery-map,.our-services,.home-info,.contact-details,.company-about,.home-articles'))continue;
  const link=el.closest('a');
  if(link&&!link.querySelector('h3'))continue;
  if(link&&el.closest('[class*=link],[class*=btn]'))continue;
  nodes.push(node);
 }
 for(const text of nodes){const space=document.createElement('span');space.className='blank-copy';space.setAttribute('aria-hidden','true');space.textContent=text.textContent;text.replaceWith(space);}
 root.querySelectorAll('h1,h2,h3').forEach(el=>{if(!el.innerText.trim())el.setAttribute('aria-hidden','true');});
 root.querySelectorAll('.accordion-trigger').forEach((e,i)=>e.setAttribute('aria-label','Раскрыть блок '+(i+1)));
 root.querySelectorAll('a').forEach(e=>{if(e.querySelector('h3'))e.setAttribute('aria-label',e.querySelector('[class*=card-link]')?.textContent.trim()||'Подробнее');else if(!e.textContent.trim())e.setAttribute('aria-label','Открыть фотографию');});
}
function init(){document.querySelectorAll('a[href="/reviews/"],a[href="/#reviews"]').forEach(a=>a.remove());document.querySelectorAll('a[href]').forEach(a=>{const u=new URL(a.href,location.origin);const id=u.origin===location.origin&&sectionRoute(u.pathname);if(id)a.setAttribute('href','/#'+id);});document.querySelectorAll('.site-navigation a,.header-catalog').forEach(a=>{const active=a.getAttribute('href')==='/catalog/'?location.pathname.startsWith('/catalog'):a.getAttribute('href')===location.pathname;if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));if(location.pathname.startsWith('/catalog')||location.pathname.startsWith('/cart')){mountCatalog({detail:(p,html)=>modal(p.name,html),request:summary=>{modal('Оставить заявку',form());dialog.querySelector('[name=order]').value=summary;dialog.querySelector('.order-note').hidden=false;}});applyCity(currentCity);mountMotion();updateCartBadges();return;}updateCartBadges();if(location.pathname==='/')blankContent(main);initForms(main);applyCity(currentCity);mountMotion();$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));}

function setTheme(theme){document.documentElement.dataset.theme=theme;document.querySelector('link[rel=icon]').href='/brand/mark-'+theme+'.svg';storage.set('metall-theme',theme);$$('[data-theme-toggle]').forEach(b=>{b.innerHTML=icon(theme==='dark'?'sun':'moon');b.setAttribute('aria-label',theme==='dark'?'Включить светлую тему':'Включить тёмную тему');b.setAttribute('aria-pressed',String(theme==='dark'));});}
function chooseConsent(allow){storage.set('metall-consent-v3',JSON.stringify({preferences:allow,googleAnalytics:allow,expires:Date.now()+180*86400000}));if(allow&&manualCity&&currentCity)storage.set('metall-city',currentCity);else storage.remove('metall-city');$('.cookie-popup').hidden=true;if(allow)trackPage();else if(analyticsStarted){window['ga-disable-'+gaId]=true;window.ym(counterId,'destruct');location.reload();}}
document.addEventListener('click',e=>{const detailAdd=e.target.closest('[data-detail-add]');if(detailAdd){addFromDetail(detailAdd.dataset.detailAdd);detailAdd.textContent='Добавлено в корзину';return;}const trigger=e.target.closest('.accordion-trigger');if(trigger){toggleAccordion(trigger);return;}const special=e.target.closest('[data-request]');if(special){e.preventDefault();modal('Оставить заявку',form());if(special.dataset.requestService)dialog.querySelector('form').dataset.service=special.dataset.requestService;return;}const menu=e.target.closest('[data-menu]');if(menu&&!menu.matches('button')){modal('Компания','<nav class="mobile-links"><a href="/about/">О компании</a><a href="/services/">Услуги</a><a href="/#geography">Доставка</a></nav>');return;}const b=e.target.closest('button'),a=e.target.closest('a');if(b){if(/prev|next/.test(b.className)){const t=$('.swiper-wrapper',b.closest('section'));t?.scrollBy({left:(/prev/.test(b.className)?-1:1)*(t.clientWidth*.8),behavior:'smooth'});return;}if(b.matches('.reviews-card__expand')){const card=b.closest('.swiper-slide');card.classList.toggle('expanded');b.textContent=card.classList.contains('expanded')?'Свернуть':'Развернуть';b.setAttribute('aria-expanded',String(card.classList.contains('expanded')));return;}if(b.matches('.go-down-btn')){$('.consultation')?.scrollIntoView({behavior:'smooth'});return;}if(b.matches('[data-theme-toggle]'))setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');else if(b.matches('[data-city-open]'))cityModal();else if(b.hasAttribute('data-city')){manualCity=true;applyCity(b.dataset.city);if(consent()?.preferences)storage.set('metall-city',currentCity);dialog.close();}else if(b.matches('[data-auto-city]')){manualCity=false;storage.remove('metall-city');dialog.close();applyCity('');detectCity(true);}else if(b.matches('[data-request]'))modal('Оставить заявку',form());else if(b.matches('[data-catalog]'))navigate('/catalog/');else if(b.matches('[data-cart]'))navigate('/cart/');else if(b.matches('[data-menu]'))modal('Меню','<nav class="mobile-links">'+[['/catalog/','Каталог'],['/#services','Услуги'],['/#geography','Доставка'],['/#articles','Статьи'],['/#about','О компании'],['/#contact','Контакты']].map(([href,t])=>`<a href="${href}">${t}</a>`).join('')+`</nav><button class="mobile-city" data-city-open>${icon('map-pin')}<span data-city-label>${esc(currentCity||'Выбрать город')}</span></button>`);else if(b.hasAttribute('data-service'))modal(serviceNames[Number(b.dataset.service)],'<p>Пришлите чертёж или спецификацию, чтобы согласовать материал, объём работ и сроки изготовления.</p>'+requestButton);else if(b.hasAttribute('data-slide'))$('.reviews-track').scrollBy({left:Number(b.dataset.slide)*($('.review-card').getBoundingClientRect().width+24),behavior:'smooth'});else if(b.matches('.review-expand')){const card=b.closest('article');card.classList.toggle('expanded');b.setAttribute('aria-expanded',String(card.classList.contains('expanded')));b.textContent=card.classList.contains('expanded')?'Свернуть':'Читать полностью';}else if(b.matches('.dialog-close'))dialog.close();else if(b.matches('.back-top,.go-top-btn'))window.scrollTo({top:0,behavior:'smooth'});else if(b.hasAttribute('data-consent'))chooseConsent(b.dataset.consent==='yes');else if(b.matches('[data-cookie-settings]'))modal('Настройки cookies',cookieSettingsMarkup(consent()?.preferences));else if(b.matches('[data-cookie-choice]')){chooseConsent(b.dataset.cookieChoice==='yes');dialog.close();}}if(a){if(a.getAttribute('href')?.startsWith('/assets/')){e.preventDefault();modal('Фотография',`<img class="lightbox" src="${esc(a.getAttribute('href'))}" alt="Фотография склада">`);return;}const url=new URL(a.href);if(url.pathname.startsWith('/articles/')||location.pathname.startsWith('/articles/'))return;if(url.pathname.endsWith('.xml')||url.pathname.startsWith('/catalog/item/')||location.pathname.startsWith('/catalog/item/'))return;if(url.origin===location.origin&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&e.button===0){e.preventDefault();navigate(url.pathname+url.search+url.hash);}}});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog.addEventListener('close',()=>opener?.focus());window.addEventListener('popstate',render);document.addEventListener('keydown',e=>{if(e.target.matches('[data-menu]:not(button)')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click();}});setTheme(document.documentElement.dataset.theme);render();$('.cookie-popup').hidden=!!consent() && (!consent().preferences || consent().googleAnalytics === true);if(!manualCity)detectCity();

const fixedHeader=document.querySelector('.site-header');
new ResizeObserver(([entry])=>document.documentElement.style.setProperty('--header-height',entry.target.getBoundingClientRect().height+'px')).observe(fixedHeader);
let headerFrame=false;window.addEventListener('scroll',()=>{if(headerFrame)return;headerFrame=true;requestAnimationFrame(()=>{fixedHeader.classList.toggle('is-scrolled',scrollY>8);headerFrame=false;});},{passive:true});
