document.addEventListener('DOMContentLoaded', () => {

    // --- 1. КОНФИГУРАЦИЯ ---
    const cities = {
        'yaroslavl': { name: 'Ярославле', lat: 57.62, lon: 39.87 },
        'moscow': { name: 'Москве', lat: 55.75, lon: 37.61 },
        'spb': { name: 'Санкт-Петербурге', lat: 59.93, lon: 30.33 }
    };
    
    const NEWS_RSS_URL = 'https://lifekostroma.ru/category/novosti/novosti-yaroslavlya/feed/';
    const KUDAGO_RSS_URL = 'https://kudago.com/msk/events/feed/';

    let currentCity = 'yaroslavl';

    // --- 2. ПОГОДА ---
    async function fetchWeather(cityKey) {
        const city = cities[cityKey];
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true`;
        try {
            const response = await fetch(url);
            const data = await response.json();
            const temp = Math.round(data.current_weather.temperature);
            const code = data.current_weather.weathercode;
            const tempEl = document.getElementById('weather-temp');
            if (tempEl) tempEl.innerText = `${temp > 0 ? '+' : ''}${temp}°C`;
            updateWeatherEffects(code);
        } catch (error) {
            console.error('Ошибка погоды:', error);
        }
    }

    function updateWeatherEffects(weatherCode) {
        const overlay = document.getElementById('weather-overlay');
        if (!overlay) return;
        overlay.className = 'weather-overlay';
        if ((weatherCode >= 51 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82)) {
            overlay.classList.add('active', 'rain-effect');
        } else if (weatherCode >= 71 && weatherCode <= 77) {
            overlay.classList.add('active', 'snow-effect');
        }
    }

    // --- 3. НОВОСТИ (через rss2json) ---
    async function fetchNews() {
        const container = document.getElementById('news-container');
        if (!container) return;
        try {
            const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(NEWS_RSS_URL)}`;
            const response = await fetch(apiUrl);
            const data = await response.json();

            if (data.status !== 'ok' || !data.items) {
                throw new Error('rss2json не вернул данные');
            }

            container.innerHTML = '';
            const items = data.items.slice(0, 4);

            items.forEach(item => {
                const dateStr = new Date(item.pubDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
                container.innerHTML += `
                    <div class="card">
                        <div class="card-date">${dateStr}</div>
                        <div class="card-title">${item.title}</div>
                        <a href="${item.link}" target="_blank" class="card-link">Читать полностью →</a>
                    </div>
                `;
            });
        } catch (error) {
            console.error('Ошибка новостей:', error);
            container.innerHTML = '<p>Не удалось загрузить новости.</p>';
        }
    }

    // --- 4. АФИША (через rss2json) ---
    async function fetchEvents() {
        const container = document.getElementById('events-container');
        if (!container) return;
        try {
            const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(KUDAGO_RSS_URL)}`;
            const response = await fetch(apiUrl);
            const data = await response.json();

            if (data.status !== 'ok' || !data.items) {
                throw new Error('rss2json не вернул данные');
            }

            container.innerHTML = '';
            const items = data.items.slice(0, 4);

            items.forEach(item => {
                container.innerHTML += `
                    <div class="card">
                        <div class="card-title">${item.title}</div>
                        <a href="${item.link}" target="_blank" class="card-link">Купить билет →</a>
                    </div>
                `;
            });
        } catch (error) {
            console.error('Ошибка Афиши:', error);
            container.innerHTML = '<p>Не удалось загрузить афишу.</p>';
        }
    }

    // --- 5. СМЕНА ГОРОДА ---
    const citySelect = document.getElementById('city-select');
    if (citySelect) {
        citySelect.addEventListener('change', (e) => {
            currentCity = e.target.value;
            const titleEl = document.getElementById('main-title');
            if (titleEl) titleEl.innerText = `Главное в ${cities[currentCity].name}`;
            fetchWeather(currentCity);
        });
    }

    // --- ИНИЦИАЛИЗАЦИЯ ---
    fetchWeather(currentCity);
    fetchNews();
    fetchEvents();
    setInterval(() => fetchWeather(currentCity), 600000);
});
