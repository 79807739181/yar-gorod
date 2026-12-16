document.addEventListener('DOMContentLoaded', () => {

    // --- 1. КОНФИГУРАЦИЯ ---
    const cities = {
        'yaroslavl': { name: 'Ярославле', lat: 57.62, lon: 39.87, mapCenter: '39.8845%2C57.6261' },
        'moscow': { name: 'Москве', lat: 55.75, lon: 37.61, mapCenter: '37.618%2C55.755' },
        'spb': { name: 'Санкт-Петербурге', lat: 59.93, lon: 30.33, mapCenter: '30.315%2C59.939' }
    };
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

    // --- 3. НОВОСТИ ---
    async function fetchNews() {
        const container = document.getElementById('news-container');
        if (!container) return;
        try {
            const response = await fetch('./news.json');
            const data = await response.json();
            container.innerHTML = '';
            data.slice(0, 4).forEach(item => {
                container.innerHTML += `
                    <div class="card">
                        <div class="card-date">${item.date}</div>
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

    // --- 4. АФИША ---
    async function fetchEvents() {
        const container = document.getElementById('events-container');
        if (!container) return;
        try {
            const response = await fetch('./events.json');
            const data = await response.json();
            container.innerHTML = '';
            data.slice(0, 4).forEach(item => {
                container.innerHTML += `
                    <div class="card">
                        <div class="card-title">${item.title}</div>
                        <a href="${item.link}" target="_blank" class="card-link">Подробнее →</a>
                    </div>
                `;
            });
        } catch (error) {
            console.error('Ошибка афиши:', error);
            container.innerHTML = '<p>Не удалось загрузить афишу.</p>';
        }
    }

    // --- 5. КАРТА (переключение) ---
    const btnAttractions = document.getElementById('btn-attractions');
    const btnTraffic = document.getElementById('btn-traffic');
    const yandexMap = document.getElementById('yandex-map');

    function updateMap(mode) {
        if (!yandexMap) return;
        const city = cities[currentCity];
        const base = `https://yandex.ru/map-widget/v1/?ll=${city.mapCenter}&z=13&l=map`;
        if (mode === 'traffic') {
            yandexMap.src = `${base}&trf=1&text=Ярославль`;
        } else {
            yandexMap.src = `${base}&text=достопримечательности%20Ярославля`;
        }
    }

    if (btnAttractions && btnTraffic && yandexMap) {
        btnAttractions.addEventListener('click', () => {
            updateMap('attractions');
            btnAttractions.classList.add('active');
            btnTraffic.classList.remove('active');
        });
        btnTraffic.addEventListener('click', () => {
            updateMap('traffic');
            btnTraffic.classList.add('active');
            btnAttractions.classList.remove('active');
        });
    }

    // --- 6. СМЕНА ГОРОДА ---
    const citySelect = document.getElementById('city-select');
    if (citySelect) {
        citySelect.addEventListener('change', (e) => {
            currentCity = e.target.value;
            const titleEl = document.getElementById('main-title');
            if (titleEl) titleEl.innerText = `Главное в ${cities[currentCity].name}`;
            fetchWeather(currentCity);
            updateMap('attractions'); // обновить карту под новый город
        });
    }

    // --- ИНИЦИАЛИЗАЦИЯ ---
    fetchWeather(currentCity);
    fetchNews();
    fetchEvents();
    updateMap('attractions');
    setInterval(() => fetchWeather(currentCity), 600000);
});
