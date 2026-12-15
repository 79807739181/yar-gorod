document.addEventListener('DOMContentLoaded', () => {

    // --- 1. КОНФИГУРАЦИЯ ---
    const cities = {
        'yaroslavl': { name: 'Ярославле', lat: 57.62, lon: 39.87 },
        'moscow': { name: 'Москве', lat: 55.75, lon: 37.61 },
        'spb': { name: 'Санкт-Петербурге', lat: 59.93, lon: 30.33 }
    };
    
    // RSS-лента новостей Ярославля
    const NEWS_RSS_URL = 'https://lifekostroma.ru/category/novosti/novosti-yaroslavlya/feed/';
    // RSS-лента афиши KudaGo (Москва для теста)
    const KUDAGO_RSS_URL = 'https://kudago.com/msk/events/feed/';

    let currentCity = 'yaroslavl';
    
    // Список прокси-сервисов (пробуем по очереди)
    const proxies = [
        'https://api.allorigins.win/raw?url=',
        'https://api.codetabs.com/v1/proxy?quest=',
        'https://corsproxy.io/?url=',
        'https://r.jina.ai/http://'
    ];

    async function fetchWithProxy(url) {
        for (let proxy of proxies) {
            try {
                let requestUrl;
                if (proxy.includes('jina.ai')) {
                    requestUrl = proxy + url.replace('https://', '').replace('http://', '');
                } else {
                    requestUrl = proxy + encodeURIComponent(url);
                }
                
                console.log(`Пробую прокси: ${proxy}`);
                const response = await fetch(requestUrl);
                
                if (response.ok) {
                    const text = await response.text();
                    console.log(`Успех через ${proxy}, длина: ${text.length}`);
                    return text;
                }
            } catch (e) {
                console.warn(`Прокси ${proxy} не сработал:`, e.message);
            }
        }
        throw new Error('Все прокси недоступны');
    }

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

    // --- 3. НОВОСТИ (RSS) ---
    async function fetchNews() {
        const container = document.getElementById('news-container');
        if (!container) return;
        
        try {
            const xmlText = await fetchWithProxy(NEWS_RSS_URL);
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, "text/xml");
            const items = xmlDoc.querySelectorAll("item");
            
            container.innerHTML = '';
            let count = 0;

            for (let i = 0; i < items.length && count < 4; i++) {
                const title = items[i].querySelector("title")?.textContent;
                const link = items[i].querySelector("link")?.textContent;
                const pubDate = items[i].querySelector("pubDate")?.textContent;

                if (title && link) {
                    const dateObj = new Date(pubDate);
                    const dateStr = dateObj.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

                    container.innerHTML += `
                        <div class="card">
                            <div class="card-date">${dateStr}</div>
                            <div class="card-title">${title}</div>
                            <a href="${link}" target="_blank" class="card-link">Читать полностью →</a>
                        </div>
                    `;
                    count++;
                }
            }
            if (count === 0) container.innerHTML = '<p>Пока нет новостей.</p>';
        } catch (error) {
            console.error('Ошибка новостей:', error);
            container.innerHTML = '<p>Не удалось загрузить новости.</p>';
        }
    }

    // --- 4. АФИША (KudaGo RSS) ---
    async function fetchEvents() {
        const container = document.getElementById('events-container');
        if (!container) return;

        try {
            const xmlText = await fetchWithProxy(KUDAGO_RSS_URL);
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, "text/xml");
            const items = xmlDoc.querySelectorAll("item");
            
            container.innerHTML = '';
            for (let i = 0; i < 4; i++) {
                if (items[i]) {
                    const title = items[i].querySelector("title")?.textContent;
                    const link = items[i].querySelector("link")?.textContent;

                    if (title && link) {
                        container.innerHTML += `
                            <div class="card">
                                <div class="card-title">${title}</div>
                                <a href="${link}" target="_blank" class="card-link">Купить билет →</a>
                            </div>
                        `;
                    }
                }
            }
            if (container.innerHTML === '') container.innerHTML = '<p>Пока нет событий.</p>';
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
