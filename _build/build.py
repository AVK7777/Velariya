# -*- coding: utf-8 -*-
"""
Сборка сайта VELARIYA.

Все страницы собираются из этого файла: общая шапка, подвал и тексты страниц.
Как пользоваться:
  1. Поменяйте текст или ссылки ниже (например, CONFIG или PRICE).
  2. Запустите:  python build.py
  3. Готовые .html-файлы появятся в папке на уровень выше (рядом с index.html).

Можно править и сами .html-файлы напрямую, но тогда при следующей
сборке правки перезапишутся. Лучше править здесь.
"""
import os, html, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEGAL_SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "legal")

# ---------------------------------------------------------------
# Настройки: контакты, цена, реквизиты
# ---------------------------------------------------------------
CONFIG = {
    # Telegram для личных сообщений (из оферты: @kniazeva_tora). ПРОВЕРИТЬ.
    "telegram_user": "kniazeva_tora",
    # Telegram-канал
    "telegram_channel": "https://t.me/knyazeva_tora",
    # Номер WhatsApp в международном формате без +, пробелов и скобок, например 77011234567.
    # Пока пусто: кнопки WhatsApp ведут на страницу контактов.
    "whatsapp": "",
    "youtube": "https://www.youtube.com/channel/UCayMUXiUsDH2dXVfEr1AzGg",
    "ip_name": "ИП Князева",
    "ip_iin": "000000000000",
    "city": "г. Кокшетау, Республика Казахстан",
}
PRICE = "25 000 ₸"
YEAR = "2026"

TG = "https://t.me/" + CONFIG["telegram_user"]
WA = ("https://wa.me/" + CONFIG["whatsapp"]) if CONFIG["whatsapp"] else "kontakty.html#zayavka"

# ---------------------------------------------------------------
# Иконки (тонкие линии)
# ---------------------------------------------------------------
def ic(path, vb="0 0 24 24"):
    return ('<svg viewBox="%s" fill="none" stroke="currentColor" stroke-width="1.4" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>') % (vb, path)

I = {
    "heart": ic('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 3v1.5M5 4.5l1 1M19 4.5l-1 1"/>'),
    "star": ic('<path d="M12 3l2.3 5.6 6 .5-4.6 3.9 1.4 5.9L12 15.8 6.9 18.9l1.4-5.9L3.7 9.1l6-.5z"/>'),
    "compass": ic('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>'),
    "spiral": ic('<path d="M12 12a1.5 1.5 0 1 1 1.5 1.5A3 3 0 1 1 15 9a4.5 4.5 0 1 1-6 6.7A6 6 0 1 1 18 8"/>'),
    "home": ic('<path d="M4 11l8-6 8 6"/><path d="M6 10v9h12v-9"/><circle cx="12" cy="14" r="2"/>'),
    "coin": ic('<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><path d="M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>'),
    "eye": ic('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    "layers": ic('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'),
    "chat": ic('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
    "key": ic('<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>'),
    "moon": ic('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
    "card": ic('<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 8l1.2 2.8 3 .2-2.3 2 .7 3L12 14.4 9.4 16l.7-3-2.3-2 3-.2z"/>'),
    "hash": ic('<path d="M9 4L7 20M17 4l-2 16M4 9h16M3 15h16"/>'),
    "clock": ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    "shield": ic('<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    "tg": ic('<path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/><path d="M9 13l9-7"/>'),
    "wa": ic('<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8c-1-.4-1.9-1.3-2.3-2.3l.8-1-1-2z"/>'),
    "yt": ic('<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10.5 9.5l4 2.5-4 2.5z"/>'),
    "doc": ic('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>'),
    "mic": ic('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    "pen": ic('<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>'),
    "video": ic('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>'),
}

TAROT_SVG = ('<svg viewBox="0 0 40 60" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">'
             '<rect x="2" y="2" width="36" height="56" rx="4"/><rect x="6" y="6" width="28" height="48" rx="2"/>'
             '<circle cx="20" cy="26" r="7"/><path d="M20 12v4M20 36v4M13 46h14"/></svg>')

# ---------------------------------------------------------------
# Общие части
# ---------------------------------------------------------------
NAV = [
    ("index.html", "Главная"),
    ("konsultaciya.html", "Консультация"),
    ("temy.html", "Темы"),
    ("o-velariya.html", "О VELARIYA"),
    ("voprosy.html", "Вопросы"),
    ("kontakty.html", "Контакты"),
]

def head(title, desc, prefix=""):
    return f"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="{prefix}assets/img/velariya-bird.png">
<meta name="theme-color" content="#F8F1E8">
<link rel="icon" type="image/png" href="{prefix}assets/img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{prefix}assets/css/style.css">
</head>
<body>
"""

def header(active, prefix=""):
    cur = ' aria-current="page"'
    links = "\n".join(
        '      <a href="%s%s"%s>%s</a>' % (prefix, href, cur if href == active else "", name)
        for href, name in NAV)
    return f"""<header class="header">
  <div class="wrap header__in">
    <a class="brand" href="{prefix}index.html" aria-label="VELARIYA — на главную">
      <img src="{prefix}assets/img/velariya-bird.png" alt="" width="50" height="43">
      <span>VELARIYA</span>
    </a>
    <button class="burger" aria-label="Меню" aria-expanded="false"><span></span><span></span><span></span></button>
    <nav class="nav">
{links}
      <a class="btn btn--sm" href="{TG}" target="_blank" rel="noopener">Написать</a>
    </nav>
  </div>
</header>
<main>
"""

def footer(prefix=""):
    nav = "\n".join(f'          <li><a href="{prefix}{h}">{n}</a></li>' for h, n in NAV)
    return f"""</main>
<footer class="footer">
  <div class="wrap">
    <div class="footer__grid">
      <div class="footer__brand">
        <img src="{prefix}assets/img/velariya-bird-light.png" alt="" width="70" height="60">
        <b>VELARIYA</b>
        <p>Та, что за завесой.<br>Глубокая консультация по вашей ситуации с помощью Таро и нумерологии.</p>
      </div>
      <div>
        <h4>Разделы</h4>
        <ul>
{nav}
        </ul>
      </div>
      <div>
        <h4>Связаться</h4>
        <ul>
          <li><a href="{TG}" target="_blank" rel="noopener">Telegram</a></li>
          <li><a href="{prefix if not CONFIG['whatsapp'] else ''}{WA}" target="_blank" rel="noopener">WhatsApp</a></li>
          <li><a href="{CONFIG['telegram_channel']}" target="_blank" rel="noopener">Telegram-канал</a></li>
          <li><a href="{CONFIG['youtube']}" target="_blank" rel="noopener">YouTube</a></li>
        </ul>
      </div>
      <div>
        <h4>Документы</h4>
        <ul>
          <li><a href="{prefix}dokumenty/oferta.html">Публичная оферта</a></li>
          <li><a href="{prefix}dokumenty/politika.html">Политика конфиденциальности</a></li>
          <li><a href="{prefix}dokumenty/soglasie-pd.html">Согласие на обработку данных</a></li>
          <li><a href="{prefix}dokumenty/soglasie-rassylka.html">Согласие на рассылку</a></li>
        </ul>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© {YEAR} VELARIYA · {CONFIG['ip_name']} · ИИН {CONFIG['ip_iin']} · {CONFIG['city']}</span>
      <span>Консультации не заменяют помощь врача, психолога или юриста. 18+</span>
    </div>
  </div>
</footer>
<a class="btn float-cta" href="{TG}" target="_blank" rel="noopener">{I['tg']} Написать</a>
<script src="{prefix}assets/js/main.js"></script>
</body>
</html>
"""

def btns(center=False, extra=""):
    return f"""<div class="btns">
        <a class="btn" href="{TG}" target="_blank" rel="noopener">{I['tg']} Написать в Telegram</a>
        <a class="btn btn--ghost" href="{WA}"{' target="_blank" rel="noopener"' if CONFIG['whatsapp'] else ''}>{I['wa']} WhatsApp</a>{extra}
      </div>"""

def page_head(title, lead, crumb):
    return f"""<section class="page-head">
  <div class="narrow">
    <div class="crumbs"><a href="index.html">Главная</a> · {crumb}</div>
    <h1 class="grad">{title}</h1>
    <p class="lead">{lead}</p>
  </div>
</section>
"""

def cta_band(title="Начнём с вашей ситуации", text="Напишите, что происходит, и я отвечу, смогу ли помочь. Оплата только после первого разговора."):
    return f"""<section class="section on-dark sparkle cta">
  <div class="narrow reveal">
    <img src="assets/img/velariya-bird-light.png" alt="" width="110" height="95">
    <h2 class="grad">{title}</h2>
    <p class="lead" style="margin:0 auto 30px">{text}</p>
    <div class="center">{btns()}</div>
  </div>
</section>
"""

# ---------------------------------------------------------------
# Данные: темы, шаги, вопросы
# ---------------------------------------------------------------
TOPICS = [
    ("heart", "Отношения", "Отдалился партнёр, ссоры, мысли о расставании, непонимание, что происходит между вами.", True),
    ("star", "Самореализация", "Чем заниматься, куда двигаться, что мешает раскрыться и почему не получается начать.", True),
    ("compass", "Выбор и перемены", "Переезд, смена работы, важное решение, когда страшно ошибиться.", False),
    ("spiral", "Повторяющиеся сценарии", "Одни и те же ситуации, люди и ошибки, которые возвращаются снова и снова.", False),
    ("home", "Семья", "Отношения с мамой, родителями и близкими: обиды, ожидания, границы.", False),
    ("coin", "Деньги", "Отношение к деньгам и решения, которые с ними связаны.", False),
]

STEPS = [
    ("Вы пишете мне", "В Telegram или WhatsApp. С первого сообщения начинается консультация.", "сразу"),
    ("Рассказываете о ситуации", "Текстом или голосовыми. Я выслушиваю, задаю вопросы и уточняю, что вы хотите понять. Если не смогу помочь с вашим запросом, скажу об этом сразу.", "в переписке"),
    ("Оплата", "Если я берусь за ваш запрос, вы оплачиваете консультацию по ссылке. Только после разговора.", "после разговора"),
    ("Подготовка", "Делаю расклад под вашу ситуацию, обычно 10–15 карт, и смотрю даты рождения через нумерологию. При необходимости — дополнительный расклад и совместимость.", "до 3 дней"),
    ("Ответ", "В удобном формате: письменно, аудио, созвон или видео. Затем в течение суток можно задать до 3 уточняющих вопросов по теме.", "15 минут — 1,5 часа"),
]

DIFF = [
    ("eye", "В центре — вы", "Я смотрю, что происходит с вами в этой ситуации, почему вы так реагируете и почему так реагируют на вас. Чувства другого человека — лишь несколькими картами, если это нужно."),
    ("layers", "Одна тема — целиком", "Выслушиваю вашу историю, подбираю расклад под неё и добавляю нумерологию по датам рождения."),
    ("key", "Ответ, с которым можно жить дальше", "Важно не только узнать, «думал ли он обо мне», но и понять, почему мне так важно это знать."),
    ("shield", "Решение — ваше", "Карты дают совет. Выбор и ответственность за него остаются за вами. Без запугивания и обещаний."),
]

FAQ = [
    ("Почему цена одна, если консультация может длиться 15 минут или полтора часа?",
     "Вы платите за разбор ситуации: подготовку расклада, нумерологию и ответ. Время разговора зависит от того, сколько нужно, чтобы ситуация стала понятной."),
    ("А если у меня несколько тем?",
     "Каждая тема — отдельная консультация. Например, отношения и переезд — это две консультации. Так каждой ситуации достаётся полноценное внимание."),
    ("Когда платить?",
     "После того как вы расскажете о ситуации и я подтвержу, что могу помочь. Оплата 100% перед подготовкой разбора."),
    ("Что нужно прислать?",
     "Рассказ о ситуации текстом или голосовыми и даты рождения: вашу и, если нужно для темы, другого человека."),
    ("Можно ли узнать, что думает обо мне другой человек?",
     "Я могу посмотреть это несколькими картами, если это нужно для понимания вашей ситуации. Но основной разбор — о вас."),
    ("В каком формате будет ответ?",
     "Письменно, аудио, созвон или видео — выбираем вместе. После ответа в течение суток можно задать до 3 уточняющих вопросов по той же теме."),
    ("Что, если я не согласна с тем, что показали карты?",
     "Решение всегда за вами. Я объясняю, что вижу, а как поступить, выбираете вы."),
    ("Это конфиденциально?",
     "Да. Ваша история остаётся между нами и не публикуется без вашего согласия."),
    ("Из какой страны можно обратиться?",
     "Из любой: консультации проходят онлайн на русском языке. Цена указана в тенге; способ оплаты из других стран подскажу в переписке."),
    ("С чем вы не работаете?",
     "Вопросы смерти, болезней, лечения и беременности как медицинского прогноза; запросы, где нужно гарантировать событие или решить за человека; слежка за другими людьми и попытки повлиять на чужую волю. Работаю только с совершеннолетними."),
]

def topic_cards(with_badge=True):
    out = []
    for icon, title, text, main in TOPICS:
        badge = '<span class="badge">чаще всего</span><br>' if (main and with_badge) else ""
        out.append(f"""      <article class="card{' card--main' if main else ''} reveal">
        <div class="card__icon">{I[icon]}</div>
        {badge}<h3>{title}</h3>
        <p>{text}</p>
      </article>""")
    return "\n".join(out)

def features(items):
    return "\n".join(f"""      <div class="feature reveal">
        <div class="feature__ic">{I[i]}</div>
        <div><h3>{t}</h3><p>{p}</p></div>
      </div>""" for i, t, p in items)

def steps_html(short=False):
    out = []
    for t, p, time in STEPS:
        out.append(f"""      <div class="step reveal">
        <div><span class="step__time">{time}</span><h3>{t}</h3><p>{p}</p></div>
      </div>""")
    return "\n".join(out)

def faq_html(items):
    return "\n".join(f"""      <details class="reveal"><summary>{q}</summary><p>{a}</p></details>""" for q, a in items)

INCLUDED = [
    "Разговор о вашей ситуации в переписке",
    "Расклад Таро под ваш запрос (обычно 10–15 карт, при необходимости дополнительный)",
    "Нумерология по датам рождения и, если нужно, совместимость",
    "Ответ в удобном формате: письменно, аудио, созвон или видео",
    "До 3 уточняющих вопросов в течение суток после ответа",
]

INCLUDED_LI = "".join("<li>%s</li>" % x for x in INCLUDED)

def price_block():
    li = "\n".join(f"          <li>{x}</li>" for x in INCLUDED)
    return f"""<div class="price reveal">
        <span class="eyebrow">Стоимость</span>
        <div class="price__sum">{PRICE}<small>одна тема</small></div>
        <ul class="checks">
{li}
        </ul>
        <p class="muted small">Цена не зависит от длительности: иногда ясность приходит за 15 минут, иногда разговор идёт полтора часа. Вы платите за разбор, а не за время.</p>
        <div class="center" style="margin-top:26px">{btns()}</div>
      </div>"""

# ---------------------------------------------------------------
# Страницы
# ---------------------------------------------------------------
def page_index():
    return f"""<section class="hero">
  <div class="wrap hero__grid">
    <div class="reveal in">
      <span class="eyebrow">Таро · Нумерология · Консультации онлайн</span>
      <h1 class="grad">VELARIYA</h1>
      <p class="hero__tag">Та, что за завесой</p>
      <p class="hero__sub">Глубокая консультация по вашей ситуации с помощью Таро и нумерологии</p>
      <p class="lead">Не быстрые ответы «да» или «нет», а разбор того, что происходит именно с вами: в отношениях, в выборе, в том, что повторяется снова и снова. Решение остаётся за вами — я помогаю увидеть ситуацию целиком.</p>
      {btns()}
    </div>
    <div class="hero__art">
      <div class="arch">
        <div class="arch__stars"></div>
        <img src="assets/img/velariya-bird.png" alt="Логотип VELARIYA — птица" width="640" height="550">
        <div class="arch__caption"><b>VELARIYA</b>Таро 5 лет · нумерология 7 лет</div>
      </div>
    </div>
  </div>
</section>

<div class="ribbon">
  <div class="wrap ribbon__in">
    {TAROT_SVG}
    <p>Одна консультация — одна тема. Я выслушиваю вашу историю, готовлю расклад и нумерологию и объясняю, что вижу, простым языком.</p>
    {TAROT_SVG}
  </div>
</div>

<section class="section">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="eyebrow">С чем приходят</span>
      <h2 class="grad">Эта консультация<br>для вас, если…</h2>
    </div>
    <div class="grid grid--3">
{topic_cards()}
    </div>
    <p class="center muted" style="margin-top:34px">Не нашли свою ситуацию? Напишите — я скажу, смогу ли помочь. <a href="temy.html">Подробнее о темах →</a></p>
  </div>
</section>

<section class="section on-dark sparkle">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="eyebrow">Подход</span>
      <h2 class="grad">Не быстрые ответы,<br>а разбор вашей ситуации</h2>
      <p class="lead">Можно задать картам тридцать вопросов и получить тридцать коротких «да» и «нет». Я работаю иначе.</p>
    </div>
    <div class="grid grid--2">
{features(DIFF)}
    </div>
  </div>
</section>

<section class="section">
  <div class="narrow">
    <div class="section-head reveal">
      <span class="eyebrow">Как это устроено</span>
      <h2 class="grad">Как проходит<br>консультация</h2>
    </div>
    <div class="steps">
{steps_html()}
    </div>
    <p class="center" style="margin-top:30px"><a href="konsultaciya.html">Всё о консультации и пример разбора →</a></p>
  </div>
</section>

<section class="section section--sand" id="cena">
  <div class="wrap">
{price_block()}
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="reveal">
      <div class="medal"><img src="assets/img/velariya-bird-brown.png" alt="" width="640" height="550"></div>
    </div>
    <div class="reveal">
      <span class="eyebrow">О VELARIYA</span>
      <h2 class="grad">Та, что<br>за завесой</h2>
      <p>Первая часть имени связана с английским <i>veil</i> — вуаль, завеса: граница между видимым и скрытым. Это мой профессиональный образ и подход: смотреть глубже очевидного.</p>
      <p>Для меня Таро и нумерология — не способ пугать предсказаниями, а инструменты, которые помогают рассмотреть ситуацию с разных сторон и лучше понять себя. После нашей работы у человека должно остаться больше ясности и свободы собственного выбора.</p>
      <div class="btns" style="margin-top:24px"><a class="btn btn--ghost" href="o-velariya.html">Подробнее</a></div>
    </div>
  </div>
</section>

<section class="section section--sand">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="eyebrow">Отзывы</span>
      <h2 class="grad">Что говорят<br>после консультации</h2>
    </div>
    <div class="grid grid--3">
      <div class="review--empty reveal"><span class="todo">Место для отзыва</span><br><br>Публикуем только с разрешения клиента, можно анонимно.</div>
      <div class="review--empty reveal"><span class="todo">Место для отзыва</span><br><br>Подойдёт текст или скриншот переписки.</div>
      <div class="review--empty reveal"><span class="todo">Место для отзыва</span><br><br>Добавим, когда соберём 3–6 отзывов.</div>
    </div>
  </div>
</section>

<section class="section">
  <div class="narrow">
    <div class="section-head reveal">
      <span class="eyebrow">Вопросы</span>
      <h2 class="grad">Частые вопросы</h2>
    </div>
    <div class="faq">
{faq_html(FAQ[:5])}
    </div>
    <p class="center" style="margin-top:26px"><a href="voprosy.html">Все вопросы и ответы →</a></p>
  </div>
</section>

{cta_band()}"""


def page_konsultaciya():
    return page_head("Консультация", "Одна глубокая консультация по одной теме: от первого сообщения до ответов на уточняющие вопросы.", "Консультация") + f"""
<section class="section">
  <div class="narrow">
    <p class="quote reveal">Важно не только узнать, «думал ли он обо мне сегодня», но и понять, почему мне так важно это знать.</p>
  </div>
</section>

<section class="section section--sand">
  <div class="narrow">
    <div class="section-head reveal">
      <span class="eyebrow">Пять шагов</span>
      <h2 class="grad">Как всё проходит</h2>
    </div>
    <div class="steps">
{steps_html()}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="eyebrow">Формат ответа</span>
      <h2 class="grad">Как удобно вам</h2>
      <p class="lead">Формат выбираем вместе. Если вам сложно говорить вслух, подойдёт письменный ответ; если хочется живого разговора — созвон.</p>
    </div>
    <div class="grid grid--3" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
      <div class="card reveal"><div class="card__icon">{I['pen']}</div><h3>Письменно</h3><p>Подробный разбор текстом, к которому можно возвращаться.</p></div>
      <div class="card reveal"><div class="card__icon">{I['mic']}</div><h3>Аудио</h3><p>Голосовые сообщения: можно слушать в своём темпе.</p></div>
      <div class="card reveal"><div class="card__icon">{I['video']}</div><h3>Созвон или видео</h3><p>Живой разговор, где можно сразу спросить.</p></div>
    </div>
  </div>
</section>

<section class="section on-dark sparkle">
  <div class="wrap grid grid--2" style="align-items:start">
    <div class="reveal">
      <h2 class="grad" style="text-align:left">Что входит</h2>
      <ul class="checks" style="margin-left:0">
{INCLUDED_LI}
      </ul>
    </div>
    <div class="reveal">
      <h2 class="grad" style="text-align:left">Что не входит</h2>
      <ul class="checks minus" style="margin-left:0">
        <li>Другая тема. Отношения и переезд — это две консультации по {PRICE}.</li>
        <li>Список из 30 быстрых вопросов «да / нет».</li>
        <li>Гарантии событий и решения за вас.</li>
        <li>Медицинские, психологические и юридические заключения.</li>
      </ul>
    </div>
  </div>
</section>

<section class="section">
  <div class="narrow">
    <div class="section-head reveal">
      <span class="eyebrow">Пример из практики</span>
      <h2 class="grad">Как выглядит разбор</h2>
      <p class="lead">История изменена и публикуется анонимно.</p>
    </div>
    <dl class="case reveal">
      <dt>С чем пришла</dt>
      <dd>Женщина не понимала, что происходит с мужем: он отстранился, стал придираться к детям. Она винила себя и думала о разводе.</dd>
      <dt>Что смотрели</dt>
      <dd>Не «что он думает», а что происходит с ней самой в этих отношениях: как она проявляется, почему так реагирует. Через нумерологию — особенности мужа: например, человеку с числом 7 свойственно уходить в себя.</dd>
      <dt>Что изменилось</dt>
      <dd>Поняв это, клиентка перестала принимать его отстранённость на свой счёт — и смогла спокойно решить, что делать дальше. Решение осталось за ней.</dd>
    </dl>
  </div>
</section>

<section class="section section--sand">
  <div class="wrap">
{price_block()}
  </div>
</section>
"""


def page_temy():
    rows = []
    more = {
        "Отношения": "Смотрим, что происходит с вами в паре: как вы проявляетесь, чего ждёте, почему реагируете именно так. Партнёра — несколькими картами, когда это нужно для конкретики.",
        "Самореализация": "Ваши сильные стороны и ресурсы по дате рождения, что мешает двигаться и какие направления открыты сейчас.",
        "Выбор и перемены": "Разбираем варианты и то, что стоит за каждым из них для вас. Решение остаётся за вами.",
        "Повторяющиеся сценарии": "Ищем закономерность: что вы приносите в эти ситуации и что можно изменить.",
        "Семья": "Отношения с родителями и близкими: чего вы ждёте, что задевает и где ваши границы.",
        "Деньги": "Ваше отношение к деньгам, страхи и решения, которые с ними связаны.",
    }
    for icon, title, text, main in TOPICS:
        rows.append(f"""      <article class="card{' card--main' if main else ''} reveal">
        <div class="card__icon">{I[icon]}</div>
        {'<span class="badge">чаще всего</span><br>' if main else ''}<h3>{title}</h3>
        <p>{text}</p>
        <p class="muted small" style="margin-top:12px">{more[title]}</p>
      </article>""")
    return page_head("Темы", "С чем приходят на консультацию. Узнаёте свою ситуацию? Напишите — начнём с неё.", "Темы") + f"""
<section class="section">
  <div class="wrap">
    <div class="grid grid--3">
{chr(10).join(rows)}
    </div>
  </div>
</section>

<section class="section section--sand">
  <div class="narrow center reveal">
    <span class="eyebrow">Правило</span>
    <h2 class="grad">Одна консультация —<br>одна тема</h2>
    <p class="lead">Если вас волнуют и отношения, и переезд, и отношения с мамой — это три отдельные консультации по {PRICE}. Так каждая ситуация получает полноценное внимание, а не пару карт.</p>
  </div>
</section>
{cta_band("Узнали свою ситуацию?")}"""


def page_about():
    return page_head("О VELARIYA", "Имя, подход и инструменты.", "О VELARIYA") + f"""
<section class="section">
  <div class="wrap split">
    <div class="reveal"><div class="arch"><div class="arch__stars"></div><img src="assets/img/velariya-bird.png" alt="" width="640" height="550"></div></div>
    <div class="reveal">
      <span class="eyebrow">Имя</span>
      <h2 class="grad">Та, что<br>за завесой</h2>
      <p>VELARIYA — мой авторский псевдоним и имя профессионального бренда. Первая часть, VEL, связана с английским <i>veil</i> — «вуаль», «покров», «завеса»: граница между видимым и скрытым. Окончание ARIYA придаёт имени женственное и самостоятельное звучание.</p>
      <p>Для меня VELARIYA — это женщина, которая стремится видеть глубже очевидного, замечать взаимосвязи и находить ответы там, где на первый взгляд их не видно. В этом имени соединились интуиция и интеллект, символизм и аналитическое мышление.</p>
    </div>
  </div>
</section>

<section class="section on-dark sparkle">
  <div class="narrow">
    <p class="quote reveal">Мне важно, чтобы человек после нашей работы получал не зависимость от чужого мнения, а больше ясности, понимания и свободы собственного выбора.</p>
  </div>
</section>

<section class="section">
  <div class="wrap split split--rev">
    <div class="reveal"><div class="medal"><img src="assets/img/velariya-bird-brown.png" alt="" width="640" height="550"></div></div>
    <div class="reveal">
      <span class="eyebrow">Опыт и инструменты</span>
      <h2 class="grad">Чем я работаю</h2>
      <p>Нумерология — моя основная специализация, ей я занимаюсь 7 лет; Таро — 5 лет. Учусь и практикую системно.</p>
      <ul class="tools">
        <li><b>Нумерология:</b> западная нумерология, психоматрица на основе квадрата Пифагора, метод Дорис Кастийо Мендоса.</li>
        <li><b>Таро:</b> колоды Райдера — Уэйта и Манара, подход английской школы Таро и собственный метод, сложившийся за годы практики и учёбы у разных преподавателей.</li>
        <li><b>Образование:</b> дипломы и сертификаты по Таро и нумерологии. <span class="todo">Названия школ добавим</span></li>
      </ul>
    </div>
  </div>
</section>

<section class="section section--sand">
  <div class="wrap">
    <div class="section-head reveal">
      <span class="eyebrow">Принципы</span>
      <h2 class="grad">Как я работаю</h2>
    </div>
    <div class="grid grid--3">
      <div class="card reveal"><div class="card__icon">{I['chat']}</div><h3>Запрос вместо гадания</h3><p>Работаем с вашей ситуацией, а не с любопытством «думал ли он обо мне сегодня».</p></div>
      <div class="card reveal"><div class="card__icon">{I['eye']}</div><h3>В центре — вы</h3><p>Другого человека смотрим лишь несколькими картами, когда это нужно для конкретики.</p></div>
      <div class="card reveal"><div class="card__icon">{I['moon']}</div><h3>Без мистического тумана</h3><p>Объясняю понятным языком, без запугивания и категоричных обещаний. Решение и ответственность — ваши.</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="narrow">
    <div class="section-head reveal">
      <span class="eyebrow">Границы</span>
      <h2 class="grad">С чем я не работаю</h2>
    </div>
    <ul class="checks minus reveal" style="max-width:640px">
      <li>Вопросы смерти, болезней, лечения и беременности как медицинского прогноза.</li>
      <li>Запросы, где нужно гарантировать событие или решить за человека.</li>
      <li>Слежка за другими людьми и попытки повлиять на чужую волю.</li>
      <li>Несовершеннолетние: работаю только со взрослыми.</li>
    </ul>
    <p class="center muted" style="margin-top:24px">Консультация не заменяет помощь врача, психолога или юриста.</p>
  </div>
</section>
{cta_band()}"""


def page_faq():
    return page_head("Вопросы и ответы", "Если не нашли ответ — просто напишите.", "Вопросы") + f"""
<section class="section">
  <div class="narrow">
    <div class="faq">
{faq_html(FAQ)}
    </div>
  </div>
</section>
{cta_band("Остался вопрос?", "Напишите в Telegram или WhatsApp — отвечу лично.")}"""


def page_contacts():
    topics_opts = "".join(f"<option>{t[1]}</option>" for t in TOPICS) + "<option>Другое</option>"
    wa_card = (f'<a class="contact reveal" href="{WA}" target="_blank" rel="noopener"><span class="contact__ic">{I["wa"]}</span><span><b>WhatsApp</b><span>+{CONFIG["whatsapp"]}</span></span></a>'
               if CONFIG["whatsapp"] else
               f'<div class="contact reveal"><span class="contact__ic">{I["wa"]}</span><span><b>WhatsApp</b><span class="todo">номер добавим</span></span></div>')
    wa_btn = '<button class="btn btn--ghost" type="submit" value="whatsapp">' + I['wa'] + ' Отправить в WhatsApp</button>' if CONFIG["whatsapp"] else ""
    return page_head("Контакты", "Напишите мне — начнём с вашей ситуации. Консультации онлайн, на русском языке, часовой пояс Казахстана (UTC+5).", "Контакты") + f"""
<section class="section">
  <div class="wrap split" style="align-items:start">
    <div>
      <span class="eyebrow">Написать напрямую</span>
      <h2 class="grad" style="text-align:left">Связаться</h2>
      <div class="grid" style="margin-top:20px">
        <a class="contact reveal" href="{TG}" target="_blank" rel="noopener"><span class="contact__ic">{I['tg']}</span><span><b>Telegram</b><span>@{CONFIG['telegram_user']}</span></span></a>
        {wa_card}
        <a class="contact reveal" href="{CONFIG['telegram_channel']}" target="_blank" rel="noopener"><span class="contact__ic">{I['moon']}</span><span><b>Telegram-канал</b><span>публикации и эфиры с разборами</span></span></a>
        <a class="contact reveal" href="{CONFIG['youtube']}" target="_blank" rel="noopener"><span class="contact__ic">{I['yt']}</span><span><b>YouTube</b><span>видео о Таро и нумерологии</span></span></a>
      </div>
    </div>
    <div id="zayavka">
      <span class="eyebrow">Или оставьте заявку</span>
      <h2 class="grad" style="text-align:left">Заявка</h2>
      <form class="form card" id="request-form" data-telegram="{CONFIG['telegram_user']}" data-whatsapp="{CONFIG['whatsapp']}">
        <div class="field"><label for="f-name">Как к вам обращаться</label><input id="f-name" name="name" required autocomplete="given-name"></div>
        <div class="field"><label for="f-contact">Telegram, WhatsApp или телефон</label><input id="f-contact" name="contact" required></div>
        <div class="field"><label for="f-topic">Тема</label><select id="f-topic" name="topic">{topics_opts}</select></div>
        <div class="field"><label for="f-story">Коротко о ситуации</label><textarea id="f-story" name="story" placeholder="Что происходит и что вы хотите понять"></textarea></div>
        <label class="check"><input type="checkbox" name="pd" required><span>Я соглашаюсь на <a href="dokumenty/soglasie-pd.html" target="_blank">обработку персональных данных</a> и принимаю <a href="dokumenty/politika.html" target="_blank">политику конфиденциальности</a>.</span></label>
        <label class="check"><input type="checkbox" name="ads"><span>Согласна(-ен) получать <a href="dokumenty/soglasie-rassylka.html" target="_blank">рассылку и полезные материалы</a> (по желанию).</span></label>
        <div class="btns">
          <button class="btn" type="submit" value="telegram">{I['tg']} Отправить в Telegram</button>
          {wa_btn}
        </div>
        <p class="form__note">Заявка уходит вам в мессенджер уже готовым сообщением — вы сами решаете, отправлять ли его. Оплата только после первого разговора.</p>
        <div class="form__ok" id="form-ok" role="status"></div>
      </form>
    </div>
  </div>
</section>
"""


LEGAL = [
    ("oferta", "Публичная оферта", "Договор-оферта на оказание информационно-консультационных услуг."),
    ("politika", "Политика конфиденциальности", "Политика обработки персональных данных."),
    ("soglasie-pd", "Согласие на обработку персональных данных", ""),
    ("soglasie-rassylka", "Согласие на получение рассылки", "Согласие на получение рассылки и рекламных материалов."),
]

def page_legal(slug, title, lead):
    with open(os.path.join(LEGAL_SRC, slug + ".html"), encoding="utf-8") as f:
        body = f.read()
    return f"""<section class="page-head">
  <div class="narrow">
    <div class="crumbs"><a href="../index.html">Главная</a> · Документы</div>
    <h1 class="grad" style="font-size:clamp(32px,5vw,56px)">{title}</h1>
    {f'<p class="lead">{lead}</p>' if lead else ''}
  </div>
</section>
<section class="section section--tight">
  <div class="narrow">
    <article class="doc">
{body}
    </article>
  </div>
</section>
"""

# ---------------------------------------------------------------
# Сборка
# ---------------------------------------------------------------
PAGES = [
    ("index.html", "VELARIYA — глубокая консультация с помощью Таро и нумерологии",
     "Разбор вашей ситуации с помощью Таро и нумерологии: отношения, выбор, самореализация. Одна тема — 25 000 ₸. Онлайн.", page_index),
    ("konsultaciya.html", "Консультация — VELARIYA",
     "Как проходит консультация VELARIYA: 5 шагов, формат ответа, что входит, стоимость и пример разбора.", page_konsultaciya),
    ("temy.html", "Темы консультаций — VELARIYA",
     "Отношения, самореализация, выбор и перемены, повторяющиеся сценарии, семья, деньги.", page_temy),
    ("o-velariya.html", "О VELARIYA — Таро и нумерология",
     "VELARIYA — «Та, что за завесой». Подход, инструменты и принципы работы.", page_about),
    ("voprosy.html", "Вопросы и ответы — VELARIYA",
     "Ответы на частые вопросы о консультации: цена, оплата, форматы, конфиденциальность.", page_faq),
    ("kontakty.html", "Контакты — VELARIYA",
     "Написать VELARIYA в Telegram или WhatsApp, оставить заявку на консультацию.", page_contacts),
]

def write(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    print("OK", path)

if __name__ == "__main__":
    for fn, title, desc, fnc in PAGES:
        write(fn, head(title, desc) + header(fn) + fnc() + footer())
    for slug, title, lead in LEGAL:
        write("dokumenty/%s.html" % slug,
              head(title + " — VELARIYA", title, "../") + header("", "../") + page_legal(slug, title, lead) + footer("../"))
