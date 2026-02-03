import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Navigation, MapPin, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const QiblaPage = () => {
  const [qiblaDirection, setQiblaDirection] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [deviceHeading, setDeviceHeading] = useState(0);
  const [loading, setLoading] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    getUserLocation();
  }, []);

  useEffect(() => {
    if ('DeviceOrientationEvent' in window) {
      const handleOrientation = (event) => {
        if (event.alpha !== null) {
          setDeviceHeading(360 - event.alpha);
        }
      };

      window.addEventListener('deviceorientation', handleOrientation);
      return () => window.removeEventListener('deviceorientation', handleOrientation);
    }
  }, []);

  const getUserLocation = () => {
    if ('geolocation' in navigator) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ latitude, longitude });
          await calculateQibla(latitude, longitude);
          setLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setPermissionDenied(true);
          setLoading(false);
          // Use default location (Makkah)
          calculateQibla(21.4225, 39.8262);
          toast.error('Location permission denied. Using Makkah as default.');
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser');
      setLoading(false);
    }
  };

  const calculateQibla = async (latitude, longitude) => {
    try {
      const response = await axios.post(`${API}/qibla`, {
        latitude,
        longitude
      });
      setQiblaDirection(response.data.direction);
    } catch (error) {
      console.error('Error calculating Qibla:', error);
      toast.error('Failed to calculate Qibla direction');
    }
  };

  const compassRotation = qiblaDirection !== null ? qiblaDirection - deviceHeading : 0;

  return (
    <div data-testid="qibla-page" className="min-h-screen p-6 pb-24">
      {/* Header */}
      <div className="mb-8 fade-in">
        <h1 className="font-playfair text-4xl font-bold text-stone-900 mb-2">
          Qibla Finder
        </h1>
        <p className="text-stone-600 text-sm">Find the direction to the Kaaba in Mecca</p>
      </div>

      {/* Main Compass Card */}
      <div className="relative bg-white rounded-3xl p-8 border border-stone-200 shadow-lg mb-6 fade-in">
        {/* Background Pattern */}
        <div className="absolute inset-0 rounded-3xl pattern-overlay"></div>
        
        {loading ? (
          <div data-testid="qibla-loading" className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-emerald-700 animate-spin mb-4" />
            <p className="text-stone-600">Detecting your location...</p>
          </div>
        ) : (
          <div className="relative z-10">
            {/* Compass */}
            <div data-testid="qibla-compass" className="relative w-64 h-64 mx-auto mb-8">
              {/* Outer Circle */}
              <div className="absolute inset-0 rounded-full border-4 border-stone-200">
                {/* Cardinal Directions */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs font-semibold text-stone-500">N</div>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs font-semibold text-stone-500">S</div>
                <div className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-stone-500">W</div>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-stone-500">E</div>
              </div>
              
              {/* Center Point */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-emerald-700 rounded-full z-20"></div>
              
              {/* Qibla Needle */}
              <div
                data-testid="qibla-needle"
                className="compass-needle absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{
                  transform: `translate(-50%, -50%) rotate(${compassRotation}deg)`,
                  transition: 'transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)'
                }}
              >
                <div className="w-2 h-32 bg-gradient-to-t from-emerald-700 to-emerald-400 rounded-full -translate-y-16 relative">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Navigation className="w-6 h-6 text-emerald-700 fill-emerald-700" />
                  </div>
                </div>
              </div>
            </div>

            {/* Direction Info */}
            {qiblaDirection !== null && (
              <div data-testid="qibla-direction-info" className="text-center">
                <p className="text-sm text-stone-600 mb-2">Qibla Direction</p>
                <div className="flex items-center justify-center space-x-2">
                  <p className="font-playfair text-5xl font-bold text-emerald-700">
                    {Math.round(qiblaDirection)}°
                  </p>
                </div>
                <p className="text-sm text-stone-500 mt-2">
                  {getDirectionLabel(qiblaDirection)}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Location Info */}
      {userLocation && (
        <div data-testid="location-info" className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 fade-in">
          <div className="flex items-center space-x-2 mb-2">
            <MapPin className="w-4 h-4 text-emerald-700" />
            <span className="text-sm font-semibold text-emerald-900">Your Location</span>
          </div>
          <p className="text-xs text-emerald-700">
            Latitude: {userLocation.latitude.toFixed(4)}°, Longitude: {userLocation.longitude.toFixed(4)}°
          </p>
        </div>
      )}

      {permissionDenied && (
        <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 mt-4">
          <p className="text-sm text-amber-900">
            <strong>Note:</strong> For accurate compass readings, please allow location access and ensure your device has a magnetometer sensor.
          </p>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-6 bg-white rounded-2xl p-6 border border-stone-200 fade-in">
        <h3 className="font-playfair text-lg font-semibold text-stone-900 mb-3">How to Use</h3>
        <ul className="space-y-2 text-sm text-stone-600">
          <li className="flex items-start">
            <span className="text-emerald-700 mr-2">1.</span>
            Allow location access when prompted
          </li>
          <li className="flex items-start">
            <span className="text-emerald-700 mr-2">2.</span>
            Hold your device flat (parallel to the ground)
          </li>
          <li className="flex items-start">
            <span className="text-emerald-700 mr-2">3.</span>
            Rotate your body until the arrow points upward
          </li>
          <li className="flex items-start">
            <span className="text-emerald-700 mr-2">4.</span>
            You are now facing the Qibla direction
          </li>
        </ul>
      </div>
    </div>
  );
};

const getDirectionLabel = (degrees) => {
  const directions = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];
  const index = Math.round(((degrees % 360) / 45)) % 8;
  return directions[index];
};

export default QiblaPage;