import React, { useState } from 'react';
import { MapPin, Bell, Info } from 'lucide-react';
import { toast } from 'sonner';

const SettingsPage = () => {
  const [city, setCity] = useState('Makkah');
  const [country, setCountry] = useState('Saudi Arabia');
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const saveSettings = () => {
    localStorage.setItem('location', JSON.stringify({ city, country }));
    localStorage.setItem('notificationsEnabled', notificationsEnabled);
    toast.success('Settings saved');
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setNotificationsEnabled(true);
        toast.success('Notifications enabled');
      } else {
        toast.error('Notification permission denied');
      }
    } else {
      toast.error('Notifications not supported');
    }
  };

  return (
    <div data-testid="settings-page" className="min-h-screen p-6 pb-24">
      {/* Header */}
      <div className="mb-8 fade-in">
        <h1 className="font-playfair text-4xl font-bold text-stone-900 mb-2">
          Settings
        </h1>
        <p className="text-stone-600 text-sm">Customize your experience</p>
      </div>

      {/* Location Settings */}
      <div data-testid="location-settings" className="bg-white rounded-2xl p-6 border border-stone-200 mb-4 fade-in">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
            <MapPin className="w-5 h-5 text-emerald-700" />
          </div>
          <div>
            <h3 className="font-playfair font-semibold text-lg text-stone-900">Location</h3>
            <p className="text-sm text-stone-600">Set your default location for prayer times</p>
          </div>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">City</label>
            <input
              data-testid="city-input"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-4 py-2 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700"
              placeholder="Enter city name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Country</label>
            <input
              data-testid="country-input"
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-4 py-2 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700"
              placeholder="Enter country name"
            />
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div data-testid="notification-settings" className="bg-white rounded-2xl p-6 border border-stone-200 mb-4 fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
              <Bell className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h3 className="font-playfair font-semibold text-lg text-stone-900">Prayer Notifications</h3>
              <p className="text-sm text-stone-600">Get notified at prayer times</p>
            </div>
          </div>
          <button
            data-testid="toggle-notifications-button"
            onClick={requestNotificationPermission}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              notificationsEnabled ? 'bg-emerald-700' : 'bg-stone-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Save Button */}
      <button
        data-testid="save-settings-button"
        onClick={saveSettings}
        className="w-full bg-emerald-700 text-white rounded-2xl p-4 font-semibold hover:bg-emerald-800 transition-colors fade-in"
      >
        Save Settings
      </button>

      {/* App Info */}
      <div className="mt-6 bg-emerald-50 rounded-2xl p-6 border border-emerald-100 fade-in">
        <div className="flex items-center space-x-3 mb-3">
          <Info className="w-5 h-5 text-emerald-700" />
          <h3 className="font-playfair font-semibold text-emerald-900">About</h3>
        </div>
        <p className="text-sm text-emerald-800 leading-relaxed">
          This Islamic app provides prayer times, Qibla direction, Quran reading, Hadith, 
          and digital Tasbih counter to help you in your daily Islamic practices.
        </p>
        <div className="mt-4 pt-4 border-t border-emerald-200">
          <p className="text-xs text-emerald-700">Version 1.0.0</p>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;