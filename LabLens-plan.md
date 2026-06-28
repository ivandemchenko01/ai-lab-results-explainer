# LabLens — полный план разработки и выпуска

> AI Lab Results Explainer · Flutter (iOS + Android) · соло-разработчик · MVP за 3 недели
> Рынки: US-English + Germany-German одновременно · TODAY = 2026-06-28 · Launch ≈ 2026-07-27
> Источник решений: market research + ASO-валидация на живых данных iTunes API (2026-06-28)

---

## 0. Executive Summary

**Что строим.** Приложение: сфотографировал бланк анализов → AI-vision извлекает маркеры, значения, единицы, дату забора и референсные диапазоны → объясняет каждый показатель простым языком, помечает норма/отклонение, ведёт тренды во времени, экспортирует PDF для врача. On-device / privacy-first, честный билинг.

**Почему эта ниша (валидировано).** Pure-play лидер (Carrot Care) — соло-разработчик со 147 отзывами; остальные < 35; 6+ конкурентов с нуля вышли весной 2026 → активный land-grab, **решает скорость**. Студии (Ornament) ушли в weight-loss коучинг — фокусную нишу «фото → разбор» никто не держит.

**Три рва (на чём выигрываем):**
1. **Accuracy-first OCR** — #1 жалоба на лидера: «распознавание настолько плохое, что бесполезно».
2. **Нативный немецкий парсинг** (единицы mmol/L vs mg/dL, названия маркеров DE) — EN-only конкуренты не скопируют быстро, ASO `blutwerte verstehen` почти пуст.
3. **Честный билинг + privacy on-device** — против predatory billing конкурентов (COCONUT: $59.99 без предупреждения).

**Главный риск-блокер.** OCR-точность. Доказывается на 20+ реальных бланках ДО постройки продукта. Не проходит порог → продукт не релизим.

---

## 1. Продукт

### 1.1 Целевая аудитория
- **Primary (US):** взрослые 28–55 — хронические состояния (диабет, щитовидка, ССЗ, анемия), биохакеры/ЗОЖ, тревожные о здоровье, родители-кейгиверы.
- **Primary (DE):** немецкоязычный рынок 40–65 (высший health-ARPU в ЕС, нативно не закрыт, любит privacy и PDF для врача).

### 1.2 Объём MVP (must-have для запуска)
1. **Камера / импорт** — фото бланка, загрузка изображения/PDF из галереи.
2. **AI-извлечение (core)** — маркеры, значения, единицы, **дата забора**, **референсы из самого бланка**. ← убийца Carrot Care.
3. **Human-in-the-loop проверка** — экран «проверьте распознанные значения» перед объяснением (защита от ошибок).
4. **Объяснение маркеров** — что это, норма/выше/ниже, простыми словами, «что обычно влияет».
5. **Цветовой статус** — green/amber/red по каждому + сводка «N из M вне нормы».
6. **История + тренды** — график по маркеру во времени (мультизагрузки).
7. **Экспорт PDF** — чистый «doctor-ready» отчёт с дисклеймером.
8. **Дисклеймер-флоу** — онбординг (acknowledge) + футер экранов + шапка PDF.
9. **Paywall** (RevenueCat) — честный 3-дн триал, явная дата списания.
10. **Локализация EN + DE** — нативные объяснения и парсинг, не только store-листинг.

### 1.3 Roadmap (после первых юзеров)
FR/ES нативный парсинг · семейные профили · напоминания «пора пересдать» · Apple Health / Google Fit импорт · «Спроси AI» чат по результату · конвертер единиц mmol/L ↔ mg/dL · web-загрузчик PDF из лабораторных порталов.

### 1.4 Жёсткое правило скоупа
Если OCR-точность не на уровне — это **блокер запуска**, а не «допилим». Всё остальное вторично.

---

## 2. Дизайн

**Принцип:** клинический минимализм + дружелюбие (здоровье = доверие, без «казино-AI» эстетики).

- **Цвета:** спокойная база (off-white / тёмная тема), семантика green/amber/red, один акцент бренда.
- **Типографика:** крупные читаемые числа (аудитория 40+), иерархия маркер → значение → статус.
- **Экраны (5–6):** Онбординг+дисклеймер → Камера/импорт → Проверка значений → Результат (карточки со статусом) → Деталь маркера (объяснение + мини-тренд) → История/тренды → Paywall → Settings.
- **Микро-wow:** анимация сканирования, плавная заливка статуса, скелетоны при обработке.
- **Доступность:** Dynamic Type, контраст AA, color-blind-safe (иконка + цвет, не только цвет).
- **Иконка — 2 концепта на A/B:** *Precision Lens* (капля крови в кольце-линзе, navy+teal) vs *Scan-to-Insight* (документ со scan-линиями + 3 точки green/amber/red).
- **App icon** медицински-чистый, не «AI-радуга».

---

## 3. Техническая архитектура

- **Клиент:** Flutter (один код iOS+Android, быстрый MVP).
- **AI-пайплайн:** гибрид — нативный OCR (текст) + **LLM vision** (Claude/Gemini, structured output) для извлечения и объяснений.
- **Справочник маркеров (guardrail):** курируемая база топ-40 маркеров (CBC, метаболика, липиды, витамины, щитовидка) — название, синонимы EN/DE, единицы, типовые референсы, объяснение. LLM объясняет, но **нормы/диапазоны берутся из базы** → меньше галлюцинаций и токенов.
- **Бэкенд:** минимальный serverless-прокси к LLM (ключи не в клиенте). Хранение результатов — **локально на устройстве** (privacy + меньше регуляторики). Опц. шифрованный бэкап.
- **Платежи:** RevenueCat (paywall, триал, кросс-платформа, аналитика).
- **Аналитика:** лёгкая (RevenueCat + 1 продукт-аналитикс). Ключевые события: первый успешный разбор (activation), trial→paid, OCR-fail.

---

## 4. Прайсинг и монетизация

**Модель:** Freemium + подписка (recurring-use оправдывает подписку).

- **Free:** 1–2 разбора → hard paywall (ценность уже показана).
- **Yearly (anchor): $34.99 / €34.99** · **Weekly: $4.99** (decoy: ×52 = $259) · **Lifetime: $79.99** (для privacy-аудитории и DE-скептиков подписок).
- **3-дн free trial** на yearly с **явным экраном** «бесплатно сейчас, $X спишется DD.MM, отмена в 1 тап» + **push за 24ч до списания** (убивает refund/1★).
- **EU-прайсинг — вручную** (не авто-конверт), для DE подсветить Lifetime.
- **Юнит-экономика:** 1 разбор (LLM vision) ≈ центы, кэш справочника снижает токены; при $35/год даже 3–5% conversion от органики окупает API. Лимит разборов на free-tier контролирует маржу.

---

## 5. ASO-метаданные (финал, copy-paste ready)

**Имя: LabLens** (альт. Hemio / BioRead).

### Apple — US
- **Title (23/30):** `LabLens: AI Lab Results`
- **Subtitle (30/30):** `Biomarker Tracker & Doctor PDF` · A/B: `Blood Test Explainer & Tracker`
- **Keywords (99/100):** `bloodwork,blood,test,explained,understand,trends,scan,markers,export,cbc,cholesterol,health,medical`
- **Promo (170):** «Scan any lab sheet - AI reads your bloodwork instantly, flags out-of-range markers, and explains each result in plain language. No health coach upsells. 3-day free trial.»

### Apple — DE (нативные ключи, конкуренция ≈ 0)
- **Title (28/30):** `LabLens: Blutwerte verstehen`
- **Subtitle (30/30):** `Laborbefund & Blutbild erklärt`
- **Keywords (100/100):** `blutwerte,laborbefund,blutbild,laborwerte,bluttest,verstehen,erklärt,biomarker,trends,gesundheit,pdf`

### Google Play (title лимит 50)
- **US Title (44):** `LabLens - AI Lab Results & Bloodwork Tracker` · **Short (79):** `AI reads and explains your blood test results in plain language. Tracks trends.`
- **DE Title (44):** `LabLens – Blutwerte & Laborbefunde verstehen` · **Short (76):** `KI erklärt deine Blutwerte, Laborbefunde & Trends in verständlicher Sprache.`

**Ключевая ASO-стратегия:** НЕ драться за `lab results` (там порталы — MyQuest 463k, MyLabcorp 40k). Брать long-tail: `ai lab results`, `lab results explained`, `understand blood test`, `bloodwork tracker`. Полные описания EN/DE (~2800 симв., с дисклеймером) — генерятся по шаблонам выше.

---

## 6. Комплаенс и риски

| Риск | Митигация |
|---|---|
| **Apple Medical review** (claims) | Дисклеймер «educational, not diagnosis» в 4 местах (онбординг-acknowledge + футер экранов + шапка PDF + 1-й абзац описания); формулировки без «диагноз/лечение»; App Review notes + **тестовый PDF для ревьюера** (у него нет своих анализов) |
| **Точность OCR/LLM** (ошибка → вред/1★) | Accuracy-first как блокер; human-in-the-loop «проверьте значения»; pass-bar ≥90% + 0 ошибок единиц |
| **GDPR** (DE/FR/ES) | On-device хранение, минимум сбора, нем. перевод privacy policy, Apple Privacy Label / Google Data Safety = «Data Not Collected» если всё локально |
| **Галлюцинации LLM** | Справочник маркеров как источник норм/референсов |
| **Land-grab сейчас** | Скорость: MVP в недели; немецкий клин для защиты |
| **Google Play account gate** | Новый personal-аккаунт = 20 тестеров × 14 дней closed testing → проверить статус 29.06, начать closed test до 12.07 |

**Дисклеймер (EN):** *LabLens provides general educational information to help you understand common laboratory values. It is not a medical device and does not provide diagnosis, treatment, or medical advice. Always consult a qualified healthcare professional about your results. In an emergency, contact your local emergency services.*

**Дисклеймер (DE):** *LabLens bietet allgemeine, bildende Informationen zum besseren Verständnis gängiger Laborwerte. Die App ist kein Medizinprodukt und stellt keine Diagnose, Behandlung oder medizinische Beratung dar. Besprechen Sie Ihre Werte stets mit einer qualifizierten medizinischen Fachperson. Wählen Sie im Notfall den ärztlichen Notdienst.*

---

## 7. План разработки по неделям

### Неделя 0 — Build sprint 1 · Пн 30.06 → Вс 06.07
**Цель: доказать AI-ядро.**
- AI-пайплайн: камера → vision-LLM → structured extraction → справочник маркеров → объяснение.
- Собрать топ-40 маркеров в справочник (EN/DE названия, единицы, референсы).
- **Параллельно: начать собирать 20 реальных бланков** (немецкие — самые сложные, просить заранее у друзей/Reddit).
- Foundations: Apple/Google аккаунты, резерв имени, RevenueCat-проект, домен+landing-заглушка (privacy/terms/disclaimer URL нужны до сабмита). **Проверить Google Play account gate.**

### Неделя 1 — Build sprint 2 · Пн 07.07 → Вс 13.07
- Human-in-the-loop экран проверки значений, статусы, история/тренды (график), PDF-экспорт.
- Локализация EN/DE (объяснения + парсинг), дисклеймер-флоу.
- RevenueCat: продукты (yearly $34.99 / weekly $4.99 / lifetime $79.99), EU-прайсинг вручную, paywall, триал-механика. Sandbox-тест покупки/restore/cancel iOS+Android.
- GDPR / Data Safety формы, нем. перевод privacy policy.
- **12.07: первый TestFlight + Play closed testing** (раньше, если action gate).

### Неделя 2 — Полировка + Submit · Пн 14.07 → Пт 18.07
- Ассеты EN+DE: 5 скриншотов (DE — **с настоящим немецким бланком**, mmol/L, Leukozyten/Hämoglobin/Kreatinin — это ров, показываем), иконка (2 концепта), feature graphic.
- Метаданные обоих сторов (раздел 5).
- **🔴 16.07 — OCR-БЛОКЕР:** тест на 20+ бланках (≥8 US mg/dL + ≥8 DE mmol/L + 4 edge: угол, почерк, мультистраница). **Pass-bar: ≥90% маркеров верно + 0 ошибок единиц.** Не проходит → слип 3–5 дней, фиксим. Non-negotiable.
- 17.07: финальный QA (trial→paid/restore/cancel на проде, все 4 дисклеймера, все URL живы).
- **18.07: SUBMIT** в App Store + Play production (Android — staged rollout).
- Пред-написать шаблоны ответов на отзывы и контент соцсетей (на лонче будет некогда).

### Review-окно · Сб 19.07 → Пт 25.07
Apple Medical review обычно 1–3 дня, заложить до 5. На реджект отвечать в течение часов (демо-PDF + дисклеймер-эвиденс готовы для same-day resubmit). Android staged — параллельно.

### Неделя 3 — LAUNCH · цель Пн 27.07
- 09:00 Android rollout → 20%, iOS live US+DE.
- 10:00 Landing CTA, первый TikTok/Reel + Reddit-сид.
- Весь день: краши, OCR-фейлы, первые отзывы — отвечать same-day.
- 28–31.07: если crash-free >99% и нет ошибок единиц → Android 20%→50%→100% за 3 дня.

### Неделя 4 · 03–09.08
Первый point-update (фиксы лончевого фидбэка, особенно OCR на непротестированных layout'ах). Включить review-prompt **после wow-момента**. Старт A/B #1 (paywall). Первый weekly KPI-обзор.

### Неделя 5 · 10–16.08
Удвоить ставку на лучше конвертящий рынок. Масштабировать выигрышный контент-угол. Жёстче сидить немецкие health-форумы (пустой ASO-клин).

### Неделя 6 · 17–23.08
Второй quality-update. Первый monthly ASO-обзор: пере-замер ранков EN+DE, правка subtitle/keywords, рефреш слабейшего скриншота. Go/iterate/pull по гейтам (раздел 9).

---

## 8. Маркетинг / GTM

- **Канал №1 — ASO** (главный для соло): long-tail US + отдельный DE-листинг (`blutwerte verstehen`, `laborbefund erklärt` — почти пусто).
- **Канал №2 — короткие видео** 4–5×/нед, 3 угла: «что реально говорят твои анализы» (разбор страшного маркера типа ferritin/LDL) · privacy on-device · **немецкий клин** (DE-видео «наконец-то приложение, понимающее немецкие Laborwerte»).
- **Канал №3 — комьюнити-сидинг:** EN — r/Biohackers, r/PeterAttia, r/QuantifiedSelf, r/selfhosted (privacy), r/flutterdev (build story). DE — r/Gesundheit, r/Fitness_de + форумы Onmeda, gesundheitsfrage.net, Lifeline (низкая конкуренция, высший рычаг). Build-in-public на X / Indie Hackers.
- **Канал №4 — review-velocity:** prompt только после wow-момента (первый успешный разбор + просмотр объяснения), никогда после OCR-ошибки, cap раз на версию. Цель: 30+ отзывов за 30 дней, 80+ за 90 (обогнать лидера-147).
- **Landing:** один скролл — wow-GIF, privacy-бейдж, claim немецкого парсинга, честная таблица цен, дисклеймер-футер. SEO: «understand blood test results» / «Blutwerte verstehen App».
- **Шаблоны ответов на отзывы (EN+DE, тон «отвечаю в 12ч»):** 5★ благодарность · 1★ OCR (действуй, не оправдывайся, проси layout на support@) · billing-путаница (предложить refund) · фича-реквест (на roadmap) · медицинский вопрос (educational lane, не давать мед-советов).

---

## 9. KPI, гейты и решения

| Метрика | Цель (D30) | Красная линия → действие |
|---|---|---|
| Activation (первый успешный разбор) | ≥70% | <50% → онбординг/OCR приоритет №1 |
| OCR success rate | ≥92% | <90% или любая ошибка единиц → хотфикс, пауза платного промо |
| Trial start | ≥25% | <12% → A/B paywall/value-prop |
| Trial→paid | ≥30% | <15% → пересмотр цены/anchor/честности билинга |
| Refund/chargeback | <5% | >10% → билинг-UX бьёт доверие |
| Avg rating | **≥4.5** | <4.3 → читать все отзывы, фикс топ-жалобы до масштабирования |
| Rating volume | 30 (D30) / 80+ (D90) | застой → усилить wow-prompt |
| Crash-free | >99.3% | <98% → стоп Android rollout |

**Гейты:**
- **Launch gate (16.07):** OCR ≥90% + 0 ошибок единиц → иначе слип. Non-negotiable.
- **Scale gate (~нед.4):** activation ≥60% И rating ≥4.5 И crash-free >99% → лить топливо в маркетинг. Иначе iterate перед тратами.
- **German-wedge gate (~нед.6):** DE-ранки top-5 И DE rating ≥4.5 → приоритет DE-глубине и форумам. Слабый DE OCR → фикс №1 независимо от US.
- **Pull/pivot gate (~24.08):** trial→paid <10% И rating <4.0 И activation <40% после 2 циклов фиксов → заморозить платный UA, вернуться к OCR/онбордингу.
- **Beat-the-leader gate (D90):** пройти ~147 отзывов лидера при ≥4.5 → ты credible #1.

---

## 10. Verification (как проверяем end-to-end)

1. **🔴 Тех-валидация AI (блокер, до продукта):** 20+ реальных бланков (EN+DE) через vision-LLM → замерить точность извлечения значений/дат/референсов. <90% или ошибки единиц → менять пайплайн.
2. **Sandbox-платежи:** trial→paid / restore / cancel на реальном устройстве, iOS+Android, EN+DE локали.
3. **ASO-проверка занятости** целевых long-tail ключей перед финалом метаданных.
4. **Стор-ревью прохождение:** дисклеймеры в 4 местах, App Review notes + тестовый PDF.
5. **Пострелизный мониторинг:** crash-free, OCR-fail rate, первые отзывы — daily первую неделю.

---

## 11. Первый шаг после утверждения

Собрать тех-прототип AI-пайплайна (камера → vision-LLM → structured extraction → справочник → объяснение) и прогнать на тестовых анализах, чтобы **пройти OCR launch-блокер до постройки UI**. Это риск №1 и точка, где проект живёт или умирает.
