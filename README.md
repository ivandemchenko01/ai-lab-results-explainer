# AI Lab Results Explainer — Monorepo

«Сфотографируй анализы — пойми их за 10 секунд.»

Кросс-платформенное мобильное приложение (iOS + Android) на **React Native (Expo)**
в монорепозитории на npm workspaces.

> ⚠️ В `tech-requirements.txt` стек указан как **Flutter**. По договорённости проект
> делается на **React Native**. Если это расхождение нужно пересмотреть — скажи.

## Структура

```
ai-lab-results-explainer/
├── apps/
│   └── mobile-app/        # Expo React Native приложение (iOS + Android + web)
├── packages/
│   └── shared/            # @lab/shared — общая доменная логика (справочник маркеров, статусы)
├── package.json           # корень, npm workspaces
└── tech-requirements.txt  # ТЗ
```

Монорепо готово к добавлению других репозиториев/пакетов: `apps/*` (например, будущий
`apps/admin` или backend) и `packages/*` (общий код, дизайн-токены, API-клиент).

## Требования

- **Node.js >= 20** (установлен 22.x)
- **Для Android**: [Android Studio](https://developer.android.com/studio) + Android SDK + эмулятор или физическое устройство
- **Для iOS**: только **macOS** + Xcode. На Windows iOS-сборка локально невозможна —
  используй приложение **Expo Go** на iPhone или облачные сборки **EAS Build**.

## Запуск

Из **корня** репозитория:

```bash
npm install              # установит зависимости всех workspaces разом
npm run mobile           # Expo dev server, окружение DEV (QR-код для Expo Go)
npm run mobile:prod      # Expo dev server, окружение PROD
npm run mobile:android   # запустит на Android эмуляторе/устройстве (dev)
npm run mobile:ios       # запустит на iOS (только macOS, dev)
npm run mobile:web       # запустит в браузере (dev)
```

📱 **Запуск на iOS (macOS): симулятор, нативная сборка, iPhone — см. [`docs/ios.md`](docs/ios.md).**

## Окружения (dev / prod)

Два окружения переключаются переменной `APP_ENV` (её выставляют npm-скрипты):

| Команда               | APP_ENV     | bundleId / package               | Название           |
|-----------------------|-------------|----------------------------------|--------------------|
| `npm run mobile`      | development | `com.labresults.explainer.dev`   | Lab Results (Dev)  |
| `npm run mobile:prod` | production  | `com.labresults.explainer`       | Lab Results Explainer |

- Конфиг приложения динамический: [`apps/mobile-app/app.config.ts`](apps/mobile-app/app.config.ts).
- Значения окружения — в `apps/mobile-app/.env.development` и `.env.production`
  (несекретные дефолты коммитятся; реальные секреты — в `*.local` или EAS secrets).
- В рантайме читаются через [`apps/mobile-app/src/config.ts`](apps/mobile-app/src/config.ts)
  (`config.appEnv`, `config.apiUrl`, `config.isDev`).
- Разные bundleId → dev и prod можно держать на устройстве одновременно.
- Облачные сборки: профили `development` / `preview` / `production` в
  [`apps/mobile-app/eas.json`](apps/mobile-app/eas.json).

Быстрейший способ увидеть приложение на телефоне: установи **Expo Go**
([iOS](https://apps.apple.com/app/expo-go/id982107779) /
[Android](https://play.google.com/store/apps/details?id=host.exp.exponent)),
запусти `npm run mobile` и отсканируй QR-код.

## Что дальше (по ТЗ, MVP за 3 недели)

Когда понадобятся нативные модули (камера, OCR, RevenueCat) — выйти за рамки Expo Go
через **dev client** и **EAS Build**:

```bash
npm i -g eas-cli
cd apps/mobile-app
eas login
eas build:configure
```

Дорожная карта MVP:

1. **Камера / импорт** — `expo-camera`, `expo-image-picker`, `expo-document-picker`.
2. **AI-извлечение** — нативный OCR (hybrid) + LLM vision; авто-дата + референсы.
   Используй последние модели Claude (Opus 4.8 / Sonnet 4.6) для vision-разбора.
3. **Объяснение маркеров** + цветовые статусы — на базе `@lab/shared`
   (`classify`, `STATUS_COLOR`) как guardrail от галлюцинаций.
4. **История / тренды** — локальное хранение (`expo-sqlite` / MMKV), on-device для GDPR.
5. **Doctor PDF** — `expo-print` + `expo-sharing`.
6. **Дисклеймер-флоу** — educational / not-diagnosis (требование Apple Medical-review).
7. **Paywall + триал** — **RevenueCat** (`react-native-purchases`), экран даты списания,
   push-напоминание за 24ч (`expo-notifications`).
8. **Локализация EN + DE** — `i18next` / `expo-localization`; парсинг единиц mmol/L vs mg/dL.

## Полезное

- `npm run typecheck` — проверка типов по всем workspaces.
- Идентификаторы приложения: bundleId / package = `com.labresults.explainer` (поменяй на свой).
- Native-папки `android/` и `ios/` генерируются `expo prebuild` и НЕ коммитятся (managed workflow).
