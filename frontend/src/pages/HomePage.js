import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Bell, Clock, Calendar, Sunrise } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HomePage = () => {
  const [prayerTimes, setPrayerTimes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState({ city: 'Makkah', country: 'Saudi Arabia' });
  const [nextPrayer, setNextPrayer] = useState(null);
  const [timeUntilNext, setTimeUntilNext] = useState('');

  useEffect(() => {
    fetchPrayerTimes();
  }, [location]);

  useEffect(() => {
    if (prayerTimes) {
      updateNextPrayer();
      const interval = setInterval(updateNextPrayer, 1000);
      return () => clearInterval(interval);
    }
  }, [prayerTimes]);

  const fetchPrayerTimes = async () => {
    try {
      setLoading(true);
      const response = await axios.post(`${API}/prayer-times`, {
        city: location.city,
        country: location.country,
        method: 2
      });
      setPrayerTimes(response.data);
    } catch (error) {
      console.error('Error fetching prayer times:', error);
      toast.error('Failed to load prayer times');
    } finally {
      setLoading(false);
    }
  };

  const updateNextPrayer = () => {
    if (!prayerTimes) return;
    
    const now = new Date();
    const prayers = [
      { name: 'Fajr', time: prayerTimes.fajr },
      { name: 'Dhuhr', time: prayerTimes.dhuhr },
      { name: 'Asr', time: prayerTimes.asr },
      { name: 'Maghrib', time: prayerTimes.maghrib },
      { name: 'Isha', time: prayerTimes.isha }
    ];

    for (const prayer of prayers) {
      const [hours, minutes] = prayer.time.split(':');
      const prayerTime = new Date();
      prayerTime.setHours(parseInt(hours), parseInt(minutes), 0);

      if (prayerTime > now) {
        setNextPrayer(prayer);
        const diff = prayerTime - now;
        const hoursLeft = Math.floor(diff / (1000 * 60 * 60));
        const minutesLeft = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secondsLeft = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeUntilNext(`${hoursLeft}h ${minutesLeft}m ${secondsLeft}s`);
        return;
      }
    }
    
    // If no prayer left today, show tomorrow's Fajr
    setNextPrayer(prayers[0]);
    setTimeUntilNext('Tomorrow');
  };

  const PrayerCard = ({ name, time, isNext }) => (
    <div
      data-testid={`prayer-card-${name.toLowerCase()}`}
      className={`flex items-center justify-between p-4 rounded-2xl transition-all duration-500 ${
        isNext
          ? 'bg-emerald-700 text-white active-prayer'
          : 'bg-white border border-stone-200'
      }`}
    >
      <div className="flex items-center space-x-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          isNext ? 'bg-white/20' : 'bg-emerald-50'
        }`}>
          <Clock className={`w-5 h-5 ${isNext ? 'text-white' : 'text-emerald-700'}`} />
        </div>
        <div>
          <h3 className={`font-playfair font-semibold text-lg ${
            isNext ? 'text-white' : 'text-stone-900'
          }`}>{name}</h3>
          {isNext && <p className="text-xs text-white/80">Next Prayer</p>}
        </div>
      </div>
      <div className="text-right">
        <p className={`font-manrope font-semibold text-xl ${
          isNext ? 'text-white' : 'text-stone-900'
        }`}>{time}</p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div data-testid="loading-state" className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-700"></div>
      </div>
    );
  }

  return (
    <div data-testid="home-page" className="min-h-screen p-6 pb-24">
      {/* Header */}
      <div className="mb-8 fade-in">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="font-playfair text-4xl font-bold text-stone-900 mb-1">
              Prayer Times
            </h1>
            <div className="flex items-center text-stone-600 space-x-2">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">{location.city}, {location.country}</span>
            </div>
          </div>
        </div>

        {/* Date Cards */}
        {prayerTimes && (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-stone-200">
              <div className="flex items-center space-x-2 mb-2">
                <Calendar className="w-4 h-4 text-emerald-700" />
                <span className="text-xs text-stone-500">Gregorian</span>
              </div>
              <p className="font-manrope font-semibold text-stone-900">
                {prayerTimes.date.day} {prayerTimes.date.month.en} {prayerTimes.date.year}
              </p>
            </div>
            <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100">
              <div className="flex items-center space-x-2 mb-2">
                <Calendar className="w-4 h-4 text-emerald-700" />
                <span className="text-xs text-emerald-700">Hijri</span>
              </div>
              <p className="font-manrope font-semibold text-emerald-900">
                {prayerTimes.hijri_date.day} {prayerTimes.hijri_date.month.en} {prayerTimes.hijri_date.year}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Next Prayer Countdown */}
      {nextPrayer && (
        <div data-testid="next-prayer-countdown" className="mb-8 bg-gradient-to-br from-amber-600 to-amber-700 rounded-3xl p-6 text-white shadow-lg fade-in">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/80 mb-1">Next Prayer</p>
              <h2 className="font-playfair text-3xl font-bold">{nextPrayer.name}</h2>
              <p className="text-white/90 mt-2">at {nextPrayer.time}</p>
            </div>
            <div className="text-right">
              <div className="bg-white/20 rounded-2xl px-4 py-3 backdrop-blur-sm">
                <p className="text-xs text-white/80 mb-1">Time Remaining</p>
                <p className="font-manrope text-2xl font-bold">{timeUntilNext}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Prayer Times List */}
      {prayerTimes && (
        <div data-testid="prayer-times-list" className="space-y-3 fade-in">
          <h3 className="font-playfair text-xl font-semibold text-stone-900 mb-4">Today's Prayers</h3>
          <PrayerCard
            name="Fajr"
            time={prayerTimes.fajr}
            isNext={nextPrayer?.name === 'Fajr'}
          />
          <div
            data-testid="sunrise-info"
            className="flex items-center justify-between p-4 rounded-2xl bg-amber-50 border border-amber-100"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <Sunrise className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-playfair font-semibold text-lg text-amber-900">Sunrise</h3>
                <p className="text-xs text-amber-700">Not a prayer time</p>
              </div>
            </div>
            <p className="font-manrope font-semibold text-xl text-amber-900">{prayerTimes.sunrise}</p>
          </div>
          <PrayerCard
            name="Dhuhr"
            time={prayerTimes.dhuhr}
            isNext={nextPrayer?.name === 'Dhuhr'}
          />
          <PrayerCard
            name="Asr"
            time={prayerTimes.asr}
            isNext={nextPrayer?.name === 'Asr'}
          />
          <PrayerCard
            name="Maghrib"
            time={prayerTimes.maghrib}
            isNext={nextPrayer?.name === 'Maghrib'}
          />
          <PrayerCard
            name="Isha"
            time={prayerTimes.isha}
            isNext={nextPrayer?.name === 'Isha'}
          />
        </div>
      )}
    </div>
  );
};

export default HomePage;