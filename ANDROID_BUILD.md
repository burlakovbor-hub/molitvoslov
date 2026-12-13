# Сборка Android-приложения (`.apk` / `.aab`) и публикация в RuStore / Google Play

Приложение **«Молитвослов»** обёрнуто в нативную Android-оболочку на **Capacitor 9** без ущерба для веб/PWA-версии (`npm run build` по-прежнему собирает чистый веб-бандл с Service Worker, а внутри Android APK Service Worker автоматически отключён и все 54 файла Нового Завета хранятся локально в `assets/public/data/bible/`).

Что работает нативно на Android:
- **Системные офлайн-уведомления-якоря** (`@capacitor/local-notifications`) с ежедневным расписанием и своей иконкой `ic_stat_prayer`;
- **Аппаратная кнопка «Назад»** (`@capacitor/app`) — пошагово закрывает открытые окна, читалки псалмов/акафистов/канонов, возвращает на вкладку «Сегодня» и только затем сворачивает приложение;
- **Цвет строки состояния** (`@capacitor/status-bar`) — синхронизируется со всеми тремя темами (`warm_light` `#FAF7F2`, `sepia` `#F3ECE0`, `night` `#161513`);
- **Экран загрузки** (`@capacitor/splash-screen`) в тоне «Тёплой бумаги» (`#FAF7F2`).

---

## Способ 1. Получить готовый `.apk` через GitHub Actions за 3 минуты (без Android Studio)

В проекте уже настроен облачный workflow [`.github/workflows/android-build.yml`](.github/workflows/android-build.yml). Android Studio на вашем ПК не требуется.

### Шаг 1. Загрузите проект в GitHub
1. Создайте новый репозиторий на [github.com](https://github.com) (можно приватный — GitHub Actions работает и в приватных репозиториях).
2. В папке проекта выполните:
   ```bash
   git init
   git branch -M main
   git add .
   git commit -m "Initial commit: Molitvoslov PWA + Android Capacitor"
   git remote add origin https://github.com/<ваш-логин>/<имя-репозитория>.git
   git push -u origin main
   ```

### Шаг 2. Дождитесь сборки и скачайте `.apk`
1. После `git push` в ветку `main` сборка запустится автоматически (или откройте на GitHub вкладку **Actions → Build Android APK → Run workflow**).
2. Подождите 2–4 минуты, пока задача **Build Debug APK** станет зелёной.
3. Откройте завершённый запуск и внизу в блоке **Artifacts** нажмите **`molitvoslov-debug-apk`** — скачается архив с файлом `app-debug.apk`.

### Шаг 3. Установите `.apk` на Android-телефон
1. Передайте `app-debug.apk` на телефон (например, через Telegram «Избранное», Google Диск или USB).
2. Нажмите на файл на телефоне. Если Android попросит разрешение на установку из неизвестных источников — разрешите для выбранного приложения и нажмите **«Установить»**.
3. После установки все тексты и Новый Завет работают полностью без интернета.

---

## Способ 2. Локальная сборка в Android Studio

### Требования
- **Node.js 24+** (требуется для `@capacitor/cli@9.1`)
- **JDK 21** (Temurin или встроенный JBR в свежей Android Studio — требуется для Android Gradle Plugin 9.4 / `JavaVersion.VERSION_21`)
- **Android Studio** с установленным Android SDK

### Команды
1. Установите зависимости (один раз):
   ```bash
   npm install
   ```
2. Соберите веб-часть и синхронизируйте её с Android-проектом:
   ```bash
   npm run android:sync
   ```
   *(выполняет `npm run build && npx cap sync android`)*
3. Откройте проект в Android Studio:
   ```bash
   npm run android:open
   ```
4. В Android Studio дождитесь индексации Gradle и нажмите:
   - **Run (▶)** — чтобы установить прямо на подключённый по USB телефон / эмулятор;
   - или **Build → Build Bundle(s) / APK(s) → Build APK(s)** — чтобы получить `.apk`.
5. Альтернативно из терминала без открытия GUI Android Studio:
   ```bash
   cd android
   ./gradlew assembleDebug
   ```
   Готовый файл появится по пути `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## Подготовка к публикации в RuStore и Google Play

### 1. Проверьте `appId` до первой публикации
По умолчанию установлен идентификатор пакета `ru.molitvoslov.guide`.
> **Важно:** после первой публикации в RuStore или Google Play изменить `appId` невозможно — придётся публиковать новое приложение.

Если хотите задать свой `appId` (например, `ru.vashdomen.molitvoslov`):
1. Измените `appId` в [`capacitor.config.ts`](capacitor.config.ts).
2. Измените `applicationId` и `namespace` в [`android/app/build.gradle`](android/app/build.gradle), а также `package_name` в [`android/app/src/main/res/values/strings.xml`](android/app/src/main/res/values/strings.xml).
3. Выполните `npm run android:sync`.

### 2. Создайте релизный ключ подписи (`keytool`)
Для публикации в магазинах нужна релизная подпись (`.jks` / `.keystore`):
```bash
keytool -genkeypair -v \
  -keystore molitvoslov-release.jks \
  -alias molitvoslov \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```
> **Критически важно:** сохраните файл `molitvoslov-release.jks` и пароли в надёжном менеджере паролей / зашифрованном бэкапе и **никогда не добавляйте их в Git**. При потере ключа вы не сможете выпускать обновления приложения.

### 3. Укажите версию релиза (`versionCode` и `versionName`)
Откройте [`android/app/build.gradle`](android/app/build.gradle) → блок `defaultConfig`:
```groovy
defaultConfig {
    applicationId "ru.molitvoslov.guide"
    minSdkVersion rootProject.ext.minSdkVersion
    versionCode 1        // Увеличивайте на +1 перед каждым новым релизом (2, 3, 4...)
    versionName "1.0.0"  // Видимая пользователям версия
}
```

### 4. Подключите релизную подпись и соберите `.aab` / `.apk`
Создайте файл `android/keystore.properties` (он не должен попадать в Git):
```properties
storeFile=../molitvoslov-release.jks
storePassword=ВАШ_ПАРОЛЬ_ХРАНИЛИЩА
keyAlias=molitvoslov
keyPassword=ВАШ_ПАРОЛЬ_КЛЮЧА
```

В [`android/app/build.gradle`](android/app/build.gradle) внутри блока `android { ... }` добавьте `signingConfigs` и привяжите `signingConfig signingConfigs.release` в `buildTypes.release` (либо подпишите сборку через **Build → Generate Signed App Bundle / APK** прямо в Android Studio — это самый простой способ).

Команды для сборки релиза из папки `android/`:
- **Signed App Bundle (`.aab`)** — требуется для **Google Play** и поддерживается **RuStore**:
  ```bash
  ./gradlew bundleRelease
  ```
  Результат: `android/app/build/outputs/bundle/release/app-release.aab`
- **Signed APK (`.apk`)** — подходит для **RuStore** и прямой раздачи:
  ```bash
  ./gradlew assembleRelease
  ```
  Результат: `android/app/build/outputs/apk/release/app-release.apk`

### 5. Разрешения и модерация магазинов
В [`android/app/src/main/AndroidManifest.xml`](android/app/src/main/AndroidManifest.xml) запрошены только минимальные разрешения:
- `INTERNET` — базовое разрешение WebView (приложение полностью работает без сети);
- `POST_NOTIFICATIONS` — показ ежедневных напоминаний-якорей на Android 13+;
- `RECEIVE_BOOT_COMPLETED` — восстановление расписания напоминаний после перезагрузки телефона;
- `SCHEDULE_EXACT_ALARM` — своевременная доставка ежедневных напоминаний по выбранным часам.

Никаких разрешений на геолокацию, камеру, микрофон, контакты, звонки или хранилище нет.
> **Примечание для Google Play:** при загрузке в Google Play Console магазин может запросить декларацию для `SCHEDULE_EXACT_ALARM` (или вы можете убрать `SCHEDULE_EXACT_ALARM` через `tools:node="remove"` в `AndroidManifest.xml`, если захотите использовать неточные будильники без декларации). В RuStore дополнительных деклараций для этого не требуется.

---

## Заготовка Политики конфиденциальности (для RuStore и Google Play)

Ниже готовый текст — его можно разместить на GitHub Pages, в Notion/Telegraph или на своём сайте и вставить ссылку в карточку приложения:

> ### Политика конфиденциальности приложения «Молитвослов»
>
> **Дата вступления в силу:** 2026 г.
>
> Приложение «Молитвослов» (`ru.molitvoslov.guide`) создано как полностью автономный (офлайн) православный молитвослов и уважает вашу приватность.
>
> 1. **Сбор персональных данных:** Приложение **не собирает, не передаёт, не хранит на удалённых серверах и не продаёт** никакие персональные данные пользователей. В приложении отсутствуют регистрация, аналитические трекеры, рекламные SDK и телеметрия.
> 2. **Локальное хранение на устройстве:** Все личные записи — Умный помянник, черновик к исповеди, личные молитвенные заметки, избранные псалмы и настройки интерфейса — хранятся **исключительно локально на вашем устройстве** и никогда не покидают его без вашего явного действия (экспорт резервной копии в JSON).
> 3. **Разрешения устройства:** Разрешение на уведомления (`POST_NOTIFICATIONS`) и планирование расписания используется только для локального показа выбранных вами ежедневных напоминаний о молитве на самом устройстве.
> 4. **Удаление данных:** Вы можете в любой момент очистить черновик к исповеди внутри приложения или удалить все данные через настройки Android или удаление приложения.
> 5. **Контакты:** По вопросам конфиденциальности можно обратиться по адресу: `<укажите ваш email>`.
