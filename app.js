let currentTemp = 0;
let isCelsius = true;

// <-- =================== API KEY ================= --->
const apiKey = "793d548c422c03db39e829bbcf950c6d";

// <-- =================== DEFAULT LOADING ================= --->
getWeather("Palwal");

// <-- =================== MAIN FUNCTION (GET WEATHER CITY) ================= --->
async function getWeather(city) {
  showLoading();

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
  const res = await fetch(url);
  const data = await res.json();

  if (data.cod != 200) {
    showError("City not found");
    return;
  }

  currentTemp = data.main.temp;

  //  WEATHER ALERT (TOP BOX)
  checkWeatherAlert(currentTemp);

  // UI update
  document.getElementById("city").innerText = data.name;
  document.getElementById("temp").innerText = Math.round(currentTemp) + "°C";

  let desc = data.weather[0].description.toLowerCase();
  let title = getWeatherTitle(desc, currentTemp);

  document.getElementById("desc").innerText = title;
  document.getElementById("feels").innerText =
    "Feels like " + Math.round(data.main.feels_like) + "°C";

  document.getElementById("time").innerText =
    "Updated: " + new Date().toLocaleTimeString();

  document.getElementById("humidity").innerHTML =
    `<i class="fa-solid fa-droplet" style="color:#4FC3F7;"></i> ${data.main.humidity} %`;

  document.getElementById("wind").innerHTML =
    `<i class="fa-solid fa-wind" style="color:#90A4AE;"></i> ${data.wind.speed} km/h`;

  document.getElementById("pressure").innerHTML =
    `<i class="fa-solid fa-gauge" style="color:#FF9800;"></i> ${data.main.pressure}`;

  document.getElementById("sunrise").innerHTML =
    `<i class="fa-solid fa-sun" style="color:#FDB813;"></i> ${new Date(data.sys.sunrise * 1000).toLocaleTimeString()}`;

  document.getElementById("sunset").innerHTML =
    `<i class="fa-solid fa-moon" style="color:#9C27B0;"></i> ${new Date(data.sys.sunset * 1000).toLocaleTimeString()}`;

  // Change Icon
  changeIcon(desc, currentTemp);

  // Change background
  changeBackground(desc, currentTemp);

  // Save recent search
  saveRecent(city);

  // Forecast
  getForecast(city);
}

//<-- =================== SEARCH INPUT ================= --->
function searchWeather() {
  const input = document.getElementById("searchInput");
  const city = input.value.trim();

  // Empty input
  if (city === "") {
    showError("Please enter a city name");
    return;
  }

  // Invalid input (only letters allowed)
  const valid = /^[a-zA-Z\s]+$/;
  if (!valid.test(city)) {
    showError("Invalid city name");
    return;
  }

  if (!city) return;
  getWeather(city);

  input.value = "";
}

// <-- =================== SEARCH BY KEY ================= --->
document
  .getElementById("searchInput")
  .addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      searchWeather();
    }
  });

// <-- =================== LOCATION ================= --->
function getLocationWeather() {
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      // Reverse Geocoding (exact city name)
      const geoUrl = `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=793d548c422c03db39e829bbcf950c6d`;

      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json();

      let cityName = geoData[0].name;

      // city nahi milti toh fallback
      if (!cityName) {
        cityName = "Delhi";
      }

      // Weather fetch
      getWeather(cityName);
    },
    () => {
      showError("Location permission denied");
    },
  );
}

// <-- =================== FORECAST ================= --->
async function getForecast(city) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

  const res = await fetch(url);
  const data = await res.json();

  const forecastDiv = document.getElementById("forecast");
  forecastDiv.innerHTML = "";

  for (let i = 0; i < 5; i++) {
    let item = data.list[i * 8];

    let day = new Date(item.dt_txt).toLocaleDateString("en-US", {
      weekday: "short",
    });

    let desc = item.weather[0].description.toLowerCase();
    let title = getWeatherTitle(desc, currentTemp);

    // forecast Weather icon
    let temp = Math.round(item.main.temp);
    let icon = "sun";

    if (
      desc.includes("cloud") ||
      desc.includes("scattered") ||
      desc.includes("broken")
    ) {
      icon = "Cloud";
    } else if (desc.includes("overcast")) {
      icon = "Overcast";
    } else if (desc.includes("rain") || desc.includes("drizzle")) {
      icon = "Rain";
    } else if (
      desc.includes("haze") ||
      desc.includes("fog") ||
      desc.includes("mist") ||
      desc.includes("smoke")
    ) {
      icon = "haze";
    } else if (desc.includes("snow")) {
      icon = "snow";
    } else if (desc.includes("thunderstorm")) {
      icon = "Thunder";
    } else if (temp <= 0) {
      icon = "snow";
    } else icon = "sun";

    temp = Math.round(item.main.temp);

    forecastDiv.innerHTML += `
       <div class="day">
      <div class="dayBox">
        <div>
          <h3>${day} ${i === 0 ? "<span>(Today)</span>" : ""}</h3>
          <p>${title}</p>
        </div>

        <div class="icon">
        <img class="forecast-icon" src="img/${icon}.png">
        </div>

      </div>

      <div class="temp">
        <h3>${temp}<sup>o</sup>C</h3>
      </div>

      <div class="possibillity">
        <h3><span><i class="fa-solid fa-cloud-rain"></i></span>${item.pop ? Math.round(item.pop * 100) : 0}%</h3>
        <h3><span><i class="fa-solid fa-wind"></i></span>${item.wind.speed} km/h</h3>
      </div>
    </div>
    
    `;
  }
}

// <-- =================== CHANGE ICON ================= --->
function changeIcon(desc, temp) {
  const icon = document.getElementById("weatherIcon");

  // FREEZING CONDITION
  if (temp <= 0) {
    icon.src = "img/snow.png";
    return;
  }

  if (
    desc.includes("cloud") ||
    desc.includes("scattered") ||
    desc.includes("broken")
  )
    icon.src = "img/Cloud.png";
  else if (desc.includes("overcast")) icon.src = "img/Overcast.png";
  else if (desc.includes("rain") || desc.includes("drizzle"))
    icon.src = "img/Rain.png";
  else if (
    desc.includes("haze") ||
    desc.includes("fog") ||
    desc.includes("mist") ||
    desc.includes("smoke")
  )
    icon.src = "img/haze.png";
  else if (desc.includes("thunderstorm")) icon.src = "img/Thunder.png";
  else icon.src = "img/sun.png";
}

// <-- =================== TITLE FIX ================= --->
function getWeatherTitle(desc, temp) {
  if (temp <= 0) return "Snowy";
  if (desc.includes("cloud")) return "Cloudy";
  if (desc.includes("rain")) return "Rainy";
  if (desc.includes("haze") || desc.includes("fog")) return "Hazy";
  if (desc.includes("thunderstorm")) return "Storm";
  if (desc.includes("clear")) return "Sunny";
  if (desc.includes("overcast")) return "Overcast";
}

// <-- =================== SAVE RECENT ================= --->
function saveRecent(city) {
  let cities = JSON.parse(localStorage.getItem("cities")) || [];

  if (!cities.includes(city)) {
    cities.unshift(city);
    cities = cities.slice(0, 5);
    localStorage.setItem("cities", JSON.stringify(cities));
  }

  showRecent();
}

// <-- =================== SHOW RECENT ================= --->
function showRecent() {
  let cities = JSON.parse(localStorage.getItem("cities")) || [];
  let html = cities
    .map(
      (c) =>
        `<span class="cursor-pointer px-2" onclick="getWeather('${c}')">${c}</span>`,
    )
    .join(" | ");

  document.getElementById("recent").innerHTML = `Recent Searches: ${html}`;
}

//<--- ================== LOADING ================= --->
function showLoading() {
  document.getElementById("temp").innerText = "Loading...";
}

//<--- ====================== TOGGLE ================= --->
const toggle = document.getElementById("toggleBtn");
const circle = document.getElementById("circle");
toggle.addEventListener("click", () => {
  if (isCelsius) {
    let f = (currentTemp * 9) / 5 + 32;
    document.getElementById("temp").innerText = Math.round(f) + "°F";
    circle.classList.add("translate-x-6");
  } else {
    document.getElementById("temp").innerText = Math.round(currentTemp) + "°C";
    circle.classList.remove("translate-x-6");
  }
  isCelsius = !isCelsius;
});

//<--- ============== ERROR BOX FUNCTION =============== --->
function showError(message) {
  const box = document.getElementById("errorBox");
  box.style.display = "block";
  box.textContent = message;

  // auto hide after 3 sec
  setTimeout(() => {
    box.style.display = "none";
  }, 3000);
}

// <-- =============== SHOW Alert! Temperature ================== --->
function showAlert(message, type = "heat") {
  const box = document.getElementById("alertBox");

  box.style.display = "block";
  box.textContent = message;

  if (type === "cold") {
    box.className = "alert-box cold";
  } else {
    box.className = "alert-box";
  }

  setTimeout(() => {
    box.style.display = "none";
  }, 3000);
}

//<--- ===================== WEATHER ALERT LOGIC ============== -->
function checkWeatherAlert(temp) {
  if (temp > 40) {
    showAlert("Heatwave Alert! Temperature is too high");
  } else if (temp < 5) {
    showAlert("Cold Alert! Temperature is too low", "cold");
  }
}

//<-- =================== CHANGE-BACKGROUND ================= --->
function changeBackground(desc, temp) {
  const body = document.body;

  if (desc.includes("rain") || desc.includes("drizzle")) {
    body.style.background =
      "url('img/rainyBackground.png') no-repeat center/cover";
  } else if (temp <= 0) {
    body.style.background =
      "url('img/snowyBackground.png') no-repeat center/cover";
  } else if (
    desc.includes("cloud") ||
    desc.includes("scattered") ||
    desc.includes("broken")
  ) {
    body.style.background = "url('img/cloudySky.png') no-repeat center/cover";
  } else if (desc.includes("clear")) {
    body.style.background = "url('img/CLEARSKY.png') no-repeat center/cover";
  } else if (desc.includes("haze") || desc.includes("fog")) {
    body.style.background =
      "url('img/foggyBackground.png') no-repeat center/cover";
  } else {
    body.style.background = "url('img/1000253457.jpg') no-repeat center/cover";
  }
}
