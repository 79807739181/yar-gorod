document.addEventListener('DOMContentLoaded', () => {

    const cities = {
        'yaroslavl': { name: 'Ярославле', lat: 57.62, lon: 39.87, mapCenter: '39.8845%2C57.6261', mapText: 'достопримечательности%20Ярославля' },
        'moscow': { name: 'Москве', lat: 55.75, lon: 37.61, mapCenter: '37.618%2C55.755', mapText: 'достопримечательности%20Москвы' },
        'spb': { name: 'Санкт-Петербурге', lat: 59.93, lon: 30.33, mapCenter: '30.315%2C59.939', mapText: 'достопримечательности%20Санкт-Петербурга' }
    };
    let currentCity = 'yaroslavl';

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

    async function fetchNews(cityKey) {
        const container = document.getElementById('news-container');
        if (!container) return;
        try {
            const response = await fetch(`./news-${cityKey}.json`);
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
            container.innerHTML = '<p>Не удалось загрузить новости.</p>';
        }
    }

    async function fetchEvents(cityKey) {
        const container = document.getElementById('events-container');
        if (!container) return;
        try {
            const response = await fetch(`./events-${cityKey}.json`);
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
            container.innerHTML = '<p>Не удалось загрузить афишу.</p>';
        }
    }

    const btnAttractions = document.getElementById('btn-attractions');
    const btnTraffic = document.getElementById('btn-traffic');
    const yandexMap = document.getElementById('yandex-map');

    function updateMap(mode) {
        if (!yandexMap) return;
        const city = cities[currentCity];
        const base = `https://yandex.ru/map-widget/v1/?ll=${city.mapCenter}&z=13&l=map`;
        if (mode === 'traffic') {
            yandexMap.src = `${base}&trf=1`;
        } else {
            yandexMap.src = `${base}&text=${city.mapText}`;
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

    const citySelect = document.getElementById('city-select');
    if (citySelect) {
        citySelect.addEventListener('change', (e) => {
            currentCity = e.target.value;
            const titleEl = document.getElementById('main-title');
            if (titleEl) titleEl.innerText = `Главное в ${cities[currentCity].name}`;
            fetchWeather(currentCity);
            fetchNews(currentCity);
            fetchEvents(currentCity);
            updateMap('attractions');
        });
    }

    fetchWeather(currentCity);
    fetchNews(currentCity);
    fetchEvents(currentCity);
    updateMap('attractions');
    setInterval(() => fetchWeather(currentCity), 600000);
});
