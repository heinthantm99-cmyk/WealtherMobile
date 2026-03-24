import { useState, useEffect } from "react";
//import { API_KEY } from 'react-native-dotenv';
import useGeoLocation from "./useGeolocation";

function useWeatherData(lat, long) {
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState(null);
  const coordinates = useGeoLocation();
  const [airPollution, setAirPollution] = useState(null);

  useEffect(() => {
    // Browser က location ပေးရင် ယူမယ်၊ မပေးရင် Bangkok coordinate ကို သုံးမယ်
    const targetLat = coordinates?.latitude || 13.7563;
    const targetLong = coordinates?.longitude || 100.5018;

    fetchWeatherData(targetLat, targetLong);
    fetchCityData(targetLat, targetLong);
    fetchAirPollutionData(targetLat, targetLong);
  }, [coordinates]); // coordinates ပြောင်းလဲမှုကို စောင့်ကြည့်မယ်

  async function fetchWeatherData(lat, long) {
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${long}&units=metric&exclude=minutely&appid=90798f5f87a3ecbb015122ec08fe06b8`;
      const response = await fetch(url);
      const data = await response.json();
      if (response.ok) {
        const formattedData = {
          current: {
            temp: data.main.temp || 0,
            feels_like: data.main.feels_like || 0, // Feels Like အတွက်
            humidity: data.main.humidity,
            pressure: data.main.pressure,
            wind_speed: data.wind.speed,
            visibility: (data.visibility || 0) / 1000, // Visibility အတွက် (km ပြောင်းရန်)
            weather: data.weather,
            dt: data.dt,
            sunrise: data.sys.sunrise,
            sunset: data.sys.sunset,
            uvi: 0,
            pop: 0,
          },
          hourly: [
            {
              dt: data.dt,
              temp: data.main.temp, // UI က item.temp လို့ ခေါ်နိုင်အောင် property ပြင်ပေးခြင်း
              weather: data.weather,
              pop: 0,
            },
          ],
          daily: [
            {
              // H:NaN L:NaN ပျောက်အောင် ဒီ structure အတိုင်း ထည့်ပေးပါ
              temp: {
                max: data.main.temp_max,
                min: data.main.temp_min,
                day: data.main.temp,
              },
              max: data.main.temp_max, // Component က temp.max မဟုတ်ဘဲ တိုက်ရိုက်ဖတ်ရင် သုံးဖို့
              min: data.main.temp_min,
              weather: data.weather,
              dt: data.dt,
              sunrise: data.sys.sunrise,
              sunset: data.sys.sunset,
              pop: 0, // NaN% ဖြစ်နေတဲ့ Chance of Precipitation အတွက် dummy value
              feels_like: { day: data.main.feels_like },
            },
          ],
        };

        setWeather(formattedData);
      } else {
        console.log("API Error:", data.message);
      }
    } catch (err) {
      console.log("Unable to fetch weahter");
    }
  }

  async function fetchCityData(lat, long) {
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${long}&&units=metric&appid=90798f5f87a3ecbb015122ec08fe06b8`;
      const response = await fetch(url);
      const data = await response.json();
      setCity({
        name: data.name,
        country: data.sys.country,
      });
    } catch (err) {
      console.log("Unable to fetch city");
    }
  }

  async function fetchAirPollutionData(lat, long) {
    try {
      const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${long}&appid=90798f5f87a3ecbb015122ec08fe06b8`;
      const response = await fetch(url);
      const airData = await response.json();
      setAirPollution(airData.list[0]);
    } catch (err) {
      console.log("Unable to fetch air pollution");
    }
  }

  return { weather, city, airPollution };
}

export default useWeatherData;
