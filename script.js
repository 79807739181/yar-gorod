document.addEventListener('DOMContentLoaded', () => {

    // --- 1. КОНФИГУРАЦИЯ ---
    const cities = {
        'yaroslavl': { name: 'Ярославле', lat: 57.62, lon: 39.87 },
        'moscow': { name: 'Москве', lat: 55.75, lon: 37.61 },
        'spb': { name: 'Санкт-Петербурге', lat: 59.93, lon: 30.33 }
    };
    let currentCity = 'yaroslavl';

    // --- 2. ПОГОДА (работает) ---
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

    // --- 3. НОВОСТИ (статические, всегда на месте) ---
    function renderNews() {
        const container = document.getElementById('news-container');
        if (!container) return;

        const news = [
            { date: '15 декабря', title: 'В Ярославле открылся новый парк на Стрелке', link: '#' },
            { date: '14 декабря', title: 'Запущены новые маршруты общественного транспорта', link: '#' },
            { date: '13 декабря', title: 'Фестиваль уличной еды пройдет в эту субботу', link: '#' },
            { date: '12 декабря', title: 'В городе стартовала новогодняя программа', link: '#' }
        ];

        container.innerHTML = news.map(item => `
            <div class="card">
                <div class="card-date">${item.date}</div>
                <div class="card-title">${item.title}</div>
                <a href="${item.link}" class="card-link">Читать полностью →</a>
            </div>
        `).join('');
    }

    // --- 4. АФИША (статические, всегда на месте) ---
    function renderEvents() {
        const container = document.getElementById('events-container');
        if (!container) return;

        const events = [
            { title: 'Выставка в музее-заповеднике', link: '#' },
            { title: 'Концерт в филармонии', link: '#' },
            { title: 'Экскурсия по Волге', link: '#' },
            { title: 'Новогодний спектакль в театре', link: '#' }
        ];

        container.innerHTML = events.map(item => `
            <div class="card">
                <div class="card-title">${item.title}</div>
                <a href="${item.link}" class="card-link">Купить билет →</a>
            </div>
        `).join('');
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
    renderNews();
    renderEvents();
    setInterval(() => fetchWeather(currentCity), 600000);
});
