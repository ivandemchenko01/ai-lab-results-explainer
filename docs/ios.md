# Запуск на iOS (macOS)

Полный гайд для разработки и запуска приложения на Mac — симулятор и физический iPhone.

---

## 1. Установка инструментов (один раз)

### Xcode
1. Поставь **Xcode** из Mac App Store (несколько ГБ, можно надолго).
2. Установи Command Line Tools и прими лицензию:
   ```bash
   xcode-select --install
   sudo xcodebuild -license accept
   ```
3. Убедись, что выбран правильный Xcode (а не только CLT):
   ```bash
   sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
   ```
4. Открой Xcode → Settings → Components и поставь хотя бы один **iOS Simulator**.

### Homebrew + утилиты
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew install node watchman
```
`watchman` ускоряет отслеживание файлов Metro (рекомендуется Expo).

### CocoaPods
Менеджер нативных зависимостей iOS (нужен для нативной сборки):
```bash
brew install cocoapods
# либо: sudo gem install cocoapods
```

> Проверка готовности: `cd apps/mobile-app && npx expo-doctor` — покажет, чего не хватает.

---

## 2. Установка проекта

```bash
git clone <repo-url> ai-lab-results-explainer   # или открой уже склонированный
cd ai-lab-results-explainer
npm install                                       # ставит все workspaces разом
```

---

## 3. Быстрый старт — симулятор через Expo Go

Самый быстрый цикл для разработки, пока нет кастомных нативных модулей
(работает чистый Expo SDK):

```bash
npm run mobile          # DEV-окружение  (из корня репо)
# затем нажми "i" в терминале — откроется iOS Simulator с Expo Go
```
- `npm run mobile:prod` — то же, но окружение PRODUCTION.
- Если симулятор не стартует сам: открой `Simulator.app` вручную, потом нажми `i`.

---

## 4. Полноценная нативная сборка — `expo run:ios`

Нужна, как только появятся нативные модули (камера, OCR, RevenueCat, push).
Команда генерирует папку `ios/`, ставит поды и собирает приложение.

```bash
cd apps/mobile-app

# DEV: сгенерировать нативный проект + собрать и запустить в симуляторе
npm run prebuild:dev
npx expo run:ios

# PROD-конфигурация
npm run prebuild:prod
npx cross-env APP_ENV=production npx expo run:ios --configuration Release
```

- `prebuild` создаёт `ios/` из `app.config.ts` (идемпотентно, `--clean` пересоздаёт).
- Папка `ios/` в git **не коммитится** (managed workflow) — генерируется заново.
- Конкретный симулятор: `npx expo run:ios --device "iPhone 16 Pro"`.

---

## 5. Запуск на физическом iPhone

1. Подключи iPhone по кабелю, на телефоне нажми **Доверять этому компьютеру**.
2. Нужен **Apple ID** в Xcode: Xcode → Settings → Accounts → добавь Apple ID.
   Бесплатного аккаунта хватает для запуска на своём устройстве (с ограничениями).
3. Открой проект в Xcode и задай Team:
   ```bash
   cd apps/mobile-app
   npm run prebuild:dev
   open ios/*.xcworkspace
   ```
   В Xcode: target → **Signing & Capabilities** → выбери свою **Team**.
4. Собери на устройство:
   ```bash
   npx expo run:ios --device      # выберет подключённый iPhone из списка
   ```
   Первый запуск: на iPhone зайди в Settings → General → VPN & Device Management
   и доверь профилю разработчика.

---

## 6. Сборка для App Store / TestFlight (EAS)

Для распространения проще облачный EAS Build (не требует ручной возни с сертификатами):

```bash
npm i -g eas-cli
eas login
cd apps/mobile-app
eas build --platform ios --profile production    # профиль из eas.json
eas submit --platform ios --profile production
```
Нужен **Apple Developer Program** ($99/год). EAS сам управляет
сертификатами и provisioning-профилями (`eas credentials`).

---

## Окружения

| Команда (из корня)    | APP_ENV     | bundleId                          | Название              |
|-----------------------|-------------|-----------------------------------|-----------------------|
| `npm run mobile`      | development | `com.labresults.explainer.dev`    | Lab Results (Dev)     |
| `npm run mobile:prod` | production  | `com.labresults.explainer`        | Lab Results Explainer |

Разные bundleId → dev и prod ставятся на устройство/симулятор **бок о бок**.
Значения берутся из `apps/mobile-app/.env.development` и `.env.production`.

---

## Типичные проблемы

- **`xcrun: error: unable to find utility "simctl"`** — выбран не тот Xcode:
  `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer`.
- **Поды не ставятся / устаревшие** — `cd ios && pod install --repo-update`.
- **`expo run:ios` падает на первом билде** — открой `ios/*.xcworkspace` в Xcode,
  собери оттуда один раз (Cmd+R), увидишь понятную ошибку подписи/Team.
- **Metro не подхватывает shared-пакет** — убедись, что запуск из корня и
  `npm install` отработал (symlink `node_modules/@lab/shared`).
- Диагностика всего сразу: `npx expo-doctor`.
