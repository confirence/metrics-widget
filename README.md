# Metrics Widget Demo (Vanilla JS + Chart.js)

Это минимальная демо-реализация тестового задания: интерактивная таблица показателей + график по клику на строку.
Реализация: Vanilla JavaScript и Chart.js. Данные взяты из `data/mock.json`.

## Запуск локально

> Важно: современные браузеры блокируют fetch локальных файлов через file://. Запустите простой static server:

1. В папке с проектом (`metrics-widget`) запустите:
   ```bash
   python3 -m http.server 8000
   ```
2. Перейдите в браузере на `http://localhost:8000/` и откройте `index.html`.

## Структура

- `index.html` — главная страница демо.
- `css/styles.css` — стили.
- `js/chart-config.js` — wrapper для Chart.js (создание/обновление графика).
- `js/app.js` — загрузка данных, рендер таблицы, обработка кликов.
- `data/mock.json` — тестовые данные.

## Как интегрировать в WordPress

1. Положите `css/styles.css` и `js/app.js` в директорию темы, например `your-theme/metrics-widget/`.
2. В `functions.php` подключите ресурсы:
   ```php
   function enqueue_metrics_widget() {
     wp_enqueue_style('metrics-widget-style', get_template_directory_uri() . '/metrics-widget/css/styles.css');
     wp_enqueue_script('metrics-widget-js', get_template_directory_uri() . '/metrics-widget/js/app.js', array(), null, true);
   }
   add_action('wp_enqueue_scripts', 'enqueue_metrics_widget');
   ```
3. Вставьте контейнер (в шаблоне или через shortcode):
   ```html
   <div id="metrics-widget">
     <div id="chart-container"><canvas id="metricChart"></canvas></div>
     <table id="metrics-table">
       ...
     </table>
   </div>
   ```
4. Убедитесь, что путь к `data/mock.json` корректный, либо замените fetch на реальный API-урл.

## Что можно улучшить

- Поддержка диапазона дат для графика.
- Lazy-load series (подгружать series по клику).
- Экспорт CSV.
- Более аккуратный дизайн и адаптивный вид таблицы для мобильных.
