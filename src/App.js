import React, { useState } from 'react';
import { Cloud, Sun, CloudRain, Wind, Droplets, Eye, MapPin, Loader } from 'lucide-react';

export default function WeatherApp() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getCoordinates = async (cityName) => {
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
    );
    const data = await response.json();
    
    if (!data.results || data.results.length === 0) {
      throw new Error('City not found');
    }
    
    return {
      lat: data.results[0].latitude,
      lon: data.results[0].longitude,
      name: data.results[0].name,
      country: data.results[0].country
    };
  };

  const getWeather = async (searchCity) => {
    if (!searchCity.trim()) {
      setError('Please enter a city name');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const coords = await getCoordinates(searchCity);
      
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,visibility&timezone=auto`
      );
      
      const data = await response.json();
      
      const weatherCode = data.current.weather_code;
      const condition = getWeatherCondition(weatherCode);
      
      setWeather({
        city: coords.name,
        country: coords.country,
        temperature: Math.round(data.current.temperature_2m),
        feelsLike: Math.round(data.current.apparent_temperature),
        humidity: data.current.relative_humidity_2m,
        windSpeed: Math.round(data.current.wind_speed_10m),
        visibility: Math.round(data.current.visibility / 1000),
        precipitation: data.current.precipitation,
        condition: condition
      });
      
      setLoading(false);
    } catch (err) {
      setError(err.message === 'City not found' ? 'City not found. Please try another city.' : 'Unable to fetch weather data');
      setLoading(false);
    }
  };

  const getWeatherCondition = (code) => {
    if (code === 0) return 'Sunny';
    if (code >= 1 && code <= 3) return 'Partly Cloudy';
    if (code >= 45 && code <= 48) return 'Foggy';
    if (code >= 51 && code <= 67) return 'Rainy';
    if (code >= 71 && code <= 77) return 'Snowy';
    if (code >= 80 && code <= 99) return 'Rainy';
    return 'Cloudy';
  };

  const handleSearch = () => {
    getWeather(city);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getWeatherIcon = (condition) => {
    switch(condition) {
      case 'Sunny': return <Sun className="w-24 h-24 text-yellow-400 animate-pulse" />;
      case 'Cloudy': return <Cloud className="w-24 h-24 text-gray-400" />;
      case 'Partly Cloudy': return <Cloud className="w-24 h-24 text-gray-300" />;
      case 'Rainy': return <CloudRain className="w-24 h-24 text-blue-400" />;
      case 'Foggy': return <Cloud className="w-24 h-24 text-gray-500" />;
      case 'Snowy': return <Cloud className="w-24 h-24 text-blue-200" />;
      default: return <Cloud className="w-24 h-24 text-gray-300" />;
    }
  };

  const getBackgroundGradient = (condition) => {
    switch(condition) {
      case 'Sunny': return 'from-yellow-400 via-orange-400 to-pink-500';
      case 'Cloudy': return 'from-gray-400 via-gray-500 to-gray-600';
      case 'Partly Cloudy': return 'from-blue-300 via-blue-400 to-indigo-500';
      case 'Rainy': return 'from-blue-500 via-blue-600 to-indigo-700';
      case 'Foggy': return 'from-gray-500 via-gray-600 to-gray-700';
      case 'Snowy': return 'from-blue-200 via-blue-300 to-blue-400';
      default: return 'from-cyan-400 via-blue-500 to-indigo-600';
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${weather ? getBackgroundGradient(weather.condition) : 'from-purple-500 via-pink-500 to-red-500'} p-4 transition-all duration-1000`}>
      <div className="max-w-2xl mx-auto pt-8">
        <h1 className="text-5xl font-bold text-white text-center mb-2 drop-shadow-lg">
          🌍 Live Weather
        </h1>
        <p className="text-white/90 text-center mb-8 text-lg">Real-time weather data from anywhere</p>
        
        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter city name (e.g., London, Tokyo, Delhi)..."
              className="w-full px-6 py-4 rounded-full text-lg bg-white/90 backdrop-blur-sm shadow-2xl focus:outline-none focus:ring-4 focus:ring-white/50 transition-all"
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-gradient-to-r from-purple-500 to-pink-500 text-white p-3 rounded-full hover:scale-110 transition-transform shadow-lg active:scale-95 disabled:opacity-50"
            >
              {loading ? <Loader className="w-6 h-6 animate-spin" /> : <MapPin className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {loading && (
          <div className="text-center text-white text-xl animate-pulse bg-white/10 backdrop-blur-sm rounded-2xl p-6">
            <Loader className="w-12 h-12 mx-auto mb-3 animate-spin" />
            Fetching live weather data...
          </div>
        )}

        {error && (
          <div className="bg-red-500/80 backdrop-blur-sm text-white p-4 rounded-2xl text-center shadow-xl mb-6">
            {error}
          </div>
        )}

        {weather && !loading && (
          <div className="bg-white/20 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/30 animate-fadeIn">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-2 mb-2">
                <MapPin className="w-6 h-6 text-white" />
                <h2 className="text-4xl font-bold text-white">{weather.city}</h2>
              </div>
              <p className="text-white/80 text-lg mb-4">{weather.country}</p>
              
              <div className="flex justify-center mb-4">
                {getWeatherIcon(weather.condition)}
              </div>
              
              <div className="text-7xl font-bold text-white mb-2">
                {weather.temperature}°C
              </div>
              <div className="text-2xl text-white/90 mb-1">{weather.condition}</div>
              <div className="text-lg text-white/80">
                Feels like {weather.feelsLike}°C
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 hover:bg-white/30 transition-all cursor-pointer transform hover:scale-105 active:scale-95">
                <div className="flex items-center gap-3 mb-2">
                  <Wind className="w-6 h-6 text-white" />
                  <span className="text-white/80 text-sm">Wind Speed</span>
                </div>
                <div className="text-2xl font-bold text-white">{weather.windSpeed} km/h</div>
              </div>

              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 hover:bg-white/30 transition-all cursor-pointer transform hover:scale-105 active:scale-95">
                <div className="flex items-center gap-3 mb-2">
                  <Droplets className="w-6 h-6 text-white" />
                  <span className="text-white/80 text-sm">Humidity</span>
                </div>
                <div className="text-2xl font-bold text-white">{weather.humidity}%</div>
              </div>

              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 hover:bg-white/30 transition-all cursor-pointer transform hover:scale-105 active:scale-95">
                <div className="flex items-center gap-3 mb-2">
                  <Eye className="w-6 h-6 text-white" />
                  <span className="text-white/80 text-sm">Visibility</span>
                </div>
                <div className="text-2xl font-bold text-white">{weather.visibility} km</div>
              </div>

              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 hover:bg-white/30 transition-all cursor-pointer transform hover:scale-105 active:scale-95">
                <div className="flex items-center gap-3 mb-2">
                  <CloudRain className="w-6 h-6 text-white" />
                  <span className="text-white/80 text-sm">Precipitation</span>
                </div>
                <div className="text-2xl font-bold text-white">{weather.precipitation} mm</div>
              </div>
            </div>

            <div className="mt-6 text-center text-white/70 text-sm">
              ⚡ Live data powered by Open-Meteo API
            </div>
          </div>
        )}

        {!weather && !loading && !error && (
          <div className="text-center text-white/90 text-xl bg-white/10 backdrop-blur-sm rounded-3xl p-12 border border-white/20">
            <Cloud className="w-32 h-32 mx-auto mb-4 opacity-80" />
            <p className="text-2xl font-semibold mb-2">Search for any city worldwide</p>
            <p className="text-lg">Get real-time weather information instantly</p>
          </div>
        )}
      </div>
    </div>
  );
}