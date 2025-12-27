let currentCity = '';
const apikey = 'c44698510f6f1ec14fbf3185191712b8';

function startApp() {
  document.getElementById('home-screen').style.display = 'none';
  document.getElementById('weather-container').style.display = 'block';
}

function toggleNav() {
  const menu = document.getElementById('nav-menu');
  menu.style.display = menu.style.display === 'flex' ? 'none' : 'flex';
}

function setTab(tab) {
  if (!currentCity) return;
  
  // Hide all forecast sections
  document.getElementById('hourly-forecast').style.display = 'none';
  document.getElementById('weekly-forecast').style.display = 'none';
  
  if (tab === 'today') {
    getweather(currentCity);
    document.getElementById('hourly-forecast').style.display = 'flex';
  } else if (tab === 'tomorrow') {
    getTomorrowForecast(currentCity);
    document.getElementById('hourly-forecast').style.display = 'flex';
  } else if (tab === 'weekly') {
    getWeeklyForecast(currentCity);
    document.getElementById('weekly-forecast').style.display = 'block';
  }
  
  toggleNav();
}

function updateDate(date = new Date()) {
  const dateDisplay = document.getElementById('date-display');
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  dateDisplay.textContent = date.toLocaleDateString(undefined, options);
  dateDisplay.style.display = 'block';
}

function getweather(cityInput) {
  const city = cityInput || document.getElementById('city').value.trim();
  if (!city) {
    alert('Enter a city name!');
    return;
  }
  currentCity = city;

  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apikey}`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apikey}`;

  fetch(currentUrl)
    .then(res => res.json())
    .then(data => {
      if (data.cod === '404') throw new Error('City not found');
      displayweather(data);
      updateDate();
      document.getElementById('nav-dot').style.display = 'flex';
    })
    .catch(err => {
      alert('Error fetching weather.');
      console.error(err);
    });

  fetch(forecastUrl)
    .then(res => res.json())
    .then(data => displayhourlyforecast(data.list))
    .catch(err => console.error(err));
}

function getTomorrowForecast(city) {
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apikey}`;
  fetch(forecastUrl)
    .then(res => res.json())
    .then(data => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      updateDate(tomorrow);

      const closest = data.list.find(item => {
        const date = new Date(item.dt * 1000);
        return date.getDate() === tomorrow.getDate();
      });

      if (closest) {
        displayweather({
          name: city,
          main: { temp: closest.main.temp },
          weather: [closest.weather[0]]
        });
      }

      displayhourlyforecast(data.list.filter(item => {
        const date = new Date(item.dt * 1000);
        return date.getDate() === tomorrow.getDate();
      }));
    })
    .catch(err => {
      alert('Error fetching tomorrow forecast.');
      console.error(err);
    });
}

function getWeeklyForecast(city) {
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apikey}`;
  
  fetch(forecastUrl)
    .then(res => res.json())
    .then(data => {
      const weeklyForecast = document.getElementById('weekly-forecast');
      weeklyForecast.innerHTML = '';
      
      // Group forecasts by day
      const dailyForecasts = {};
      data.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString(undefined, { weekday: 'long' });
        
        if (!dailyForecasts[day]) {
          dailyForecasts[day] = {
            temp: Math.round(item.main.temp - 273.15),
            icon: item.weather[0].icon,
            desc: item.weather[0].description
          };
        }
      });
      
      // Display each day's forecast
      for (const [day, forecast] of Object.entries(dailyForecasts)) {
        const iconUrl = `https://openweathermap.org/img/wn/${forecast.icon}.png`;
        
        weeklyForecast.innerHTML += `
          <div class="day-item">
            <span>${day}</span>
            <div>
              <img src="${iconUrl}" alt="${forecast.desc}">
              <span>${forecast.temp}°C</span>
            </div>
          </div>
        `;
      }
      
      updateDate();
    })
    .catch(err => {
      alert('Error fetching weekly forecast.');
      console.error(err);
    });
}

function displayweather(data) {
  const tempDiv = document.getElementById('temp-div');
  const infoDiv = document.getElementById('weather-info');
  const icon = document.getElementById('weather-icon');
  const details = document.getElementById('weather-details');

  tempDiv.innerHTML = '';
  infoDiv.innerHTML = '';
  icon.style.display = 'none';

  const temp = Math.round(data.main.temp - 273.15);
  const desc = data.weather[0].description;
  const iconCode = data.weather[0].icon;
  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

  tempDiv.innerHTML = `<p>${temp}°C</p>`;
  infoDiv.innerHTML = `<p>${data.name}</p><p>${desc}</p>`;
  icon.src = iconUrl;
  icon.alt = desc;
  icon.style.display = 'block';

  document.getElementById('feels-like').textContent = `${Math.round(data.main.feels_like - 273.15)}°C`;
  document.getElementById('humidity').textContent = `${data.main.humidity}%`;
  document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
  document.getElementById('condition').textContent = desc;
  document.getElementById('desc-icon').src = iconUrl;
  document.getElementById('desc-icon').style.display = 'block';
  details.style.display = 'flex';
}

function displayhourlyforecast(data) {
  const forecastDiv = document.getElementById('hourly-forecast');
  forecastDiv.innerHTML = '';
  const hours = data.slice(0, 8);

  hours.forEach(item => {
    const hour = new Date(item.dt * 1000).getHours().toString().padStart(2, '0');
    const temp = Math.round(item.main.temp - 273.15);
    const icon = item.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${icon}.png`;

    forecastDiv.innerHTML += `<div class="hourly-item">
      <span>${hour}:00</span>
      <img src="${iconUrl}" alt="icon">
      <span>${temp}°C</span>
    </div>`;
  });
}