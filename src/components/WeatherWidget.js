import React, { useState, useEffect } from 'react';

const PLACES = [
  { name: 'Coimbatore', lat: 11.0168, lon: 76.9558 },
  { name: 'Tirupur', lat: 11.1085, lon: 77.3411 },
  { name: 'Salem', lat: 11.6643, lon: 78.1460 },
  { name: 'Theni', lat: 10.0104, lon: 77.4768 },
];

const WeatherWidget = ({ selectedPlace: controlledPlace, onPlaceChange }) => {
  const [internalPlace, setInternalPlace] = useState('Coimbatore');
  const selectedPlace = controlledPlace ?? internalPlace;
  const setSelectedPlace = onPlaceChange ?? setInternalPlace;
  const [weather, setWeather] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [customLocation, setCustomLocation] = useState(null);

  useEffect(() => {
    let lat, lon;
    if (customLocation && selectedPlace === 'Current Location') {
      lat = customLocation.lat;
      lon = customLocation.lon;
    } else {
      const place = PLACES.find((p) => p.name === selectedPlace);
      if (!place) return;
      lat = place.lat;
      lon = place.lon;
    }

    setLoading(true);
    setError(null);

    const apiBase = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');
    const url = `${apiBase}/weather?lat=${lat}&lon=${lon}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (data.weather) {
          setWeather(data.weather);
          setRecommendation(data.recommendation);
        } else if (data.error) {
          setError(data.error);
        } else {
          setError('Could not fetch weather');
        }
      })
      .catch((err) => {
        console.error("Weather fetch error:", err);
        setError("Unable to fetch weather data");
      })
      .finally(() => setLoading(false));
  }, [selectedPlace, customLocation]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCustomLocation({
          lat: position.coords.latitude,
          lon: position.coords.longitude
        });
        setSelectedPlace('Current Location');
      },
      (err) => {
        alert("Unable to retrieve your location");
        setLoading(false);
      }
    );
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'low': return '#28a745'; // Green
      case 'medium': return '#ffc107'; // Yellow
      case 'high': return '#dc3545'; // Red
      default: return '#6c757d';
    }
  };

  const getRiskBadgeClass = (risk) => {
    switch (risk) {
      case 'low': return 'bg-success';
      case 'medium': return 'bg-warning text-dark';
      case 'high': return 'bg-danger';
      default: return 'bg-secondary';
    }
  };

  return (
    <div className="header-info-card weather-widget-card" style={{ flexWrap: 'wrap' }}>
      <div className="d-flex w-100 mb-2">
        <div className="header-info-icon">
          <i className="fas fa-cloud-sun"></i>
        </div>
        <div className="header-info-content flex-grow-1">
          <h5 className="header-info-title d-flex justify-content-between align-items-center">
            <span><i className="fas fa-map-marker-alt me-1"></i>Location & Weather</span>
            <button 
              className="btn btn-sm btn-outline-primary" 
              onClick={handleDetectLocation}
              title="Detect Location"
              style={{ fontSize: '0.75rem', padding: '0.1rem 0.4rem' }}
            >
              <i className="fas fa-location-arrow"></i>
            </button>
          </h5>
          <select
            className="form-select form-select-sm weather-select mb-2"
            value={selectedPlace}
            onChange={(e) => setSelectedPlace(e.target.value)}
          >
            {customLocation && <option value="Current Location">Current Location</option>}
            <option value="Coimbatore">Coimbatore</option>
            <option value="Tirupur">Tirupur</option>
            <option value="Salem">Salem</option>
            <option value="Theni">Theni</option>
          </select>
          {loading && (
            <small className="weather-status">
              <i className="fas fa-spinner fa-spin me-1"></i>Loading...
            </small>
          )}
          {error && (
            <small className="weather-error text-danger">{error}</small>
          )}
          {weather && !loading && (
            <div className="weather-data d-flex justify-content-between">
              <span className="weather-temp"><strong>{weather.temperature_2m}°C</strong></span>
              <span className="weather-humidity">{weather.relative_humidity_2m}% hum</span>
              <span className="weather-wind">{weather.wind_speed_10m} km/h wind</span>
            </div>
          )}
        </div>
      </div>
      
      {recommendation && !loading && !error && (
        <div className="w-100 mt-2 p-2 rounded" style={{ backgroundColor: '#f8f9fa', borderLeft: `4px solid ${getRiskColor(recommendation.risk_level)}` }}>
          <div className="d-flex align-items-center justify-content-between mb-1">
            <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>
              🌦 Spray Recommendation
            </span>
            <span className={`badge ${getRiskBadgeClass(recommendation.risk_level)}`}>
              {recommendation.risk_level.toUpperCase()} RISK
            </span>
          </div>
          <p className="mb-0 text-muted" style={{ fontSize: '0.8rem' }}>
            {recommendation.message}
          </p>
        </div>
      )}
    </div>
  );
};

export default WeatherWidget;
