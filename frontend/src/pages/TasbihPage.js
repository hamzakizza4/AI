import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sparkles, RotateCcw, History } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TasbihPage = () => {
  const [count, setCount] = useState(0);
  const [selectedDhikr, setSelectedDhikr] = useState('SubhanAllah');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const dhikrOptions = [
    { name: 'SubhanAllah', meaning: 'Glory be to Allah', target: 33 },
    { name: 'Alhamdulillah', meaning: 'Praise be to Allah', target: 33 },
    { name: 'Allahu Akbar', meaning: 'Allah is the Greatest', target: 33 },
    { name: 'La ilaha illallah', meaning: 'There is no god but Allah', target: 100 },
    { name: 'Astaghfirullah', meaning: 'I seek forgiveness from Allah', target: 100 },
  ];

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API}/tasbih/history?limit=10`);
      setHistory(response.data || []);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const incrementCount = () => {
    setCount(count + 1);
    
    // Haptic feedback if available
    if (navigator.vibrate) {
      navigator.vibrate(20);
    }

    // Check if target reached
    const currentDhikr = dhikrOptions.find(d => d.name === selectedDhikr);
    if (count + 1 === currentDhikr.target) {
      toast.success(`Target of ${currentDhikr.target} reached!`);
      if (navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
      }
    }
  };

  const resetCount = () => {
    setCount(0);
    toast.info('Counter reset');
  };

  const saveCount = async () => {
    if (count === 0) {
      toast.error('Count is zero');
      return;
    }

    try {
      await axios.post(`${API}/tasbih`, {
        count: count,
        dhikr_type: selectedDhikr
      });
      toast.success(`Saved ${count} ${selectedDhikr}`);
      setCount(0);
      fetchHistory();
    } catch (error) {
      console.error('Error saving tasbih:', error);
      toast.error('Failed to save count');
    }
  };

  const currentDhikr = dhikrOptions.find(d => d.name === selectedDhikr);
  const progress = (count / currentDhikr.target) * 100;

  return (
    <div data-testid="tasbih-page" className="min-h-screen p-6 pb-24">
      {/* Header */}
      <div className="mb-8 fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-playfair text-4xl font-bold text-stone-900 mb-2">
              Digital Tasbih
            </h1>
            <p className="text-stone-600 text-sm">Count your dhikr and remembrance</p>
          </div>
          <button
            data-testid="history-button"
            onClick={() => setShowHistory(!showHistory)}
            className="w-10 h-10 rounded-full bg-emerald-700 text-white flex items-center justify-center hover:bg-emerald-800 transition-colors"
          >
            <History className="w-5 h-5" />
          </button>
        </div>
      </div>

      {showHistory ? (
        <div data-testid="tasbih-history" className="fade-in">
          <button
            data-testid="back-to-counter-button"
            onClick={() => setShowHistory(false)}
            className="text-emerald-700 text-sm mb-4 flex items-center hover:underline"
          >
            ← Back to Counter
          </button>
          <div className="space-y-3">
            {history.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-stone-200 text-center">
                <p className="text-stone-600">No history yet. Start counting!</p>
              </div>
            ) : (
              history.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-4 border border-stone-200"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-playfair font-semibold text-lg text-stone-900">
                        {item.dhikr_type}
                      </h3>
                      <p className="text-sm text-stone-600">
                        {new Date(item.timestamp).toLocaleDateString()} at{' '}
                        {new Date(item.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-emerald-700">{item.count}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Dhikr Selector */}
          <div data-testid="dhikr-selector" className="mb-8 fade-in">
            <h3 className="font-manrope font-semibold text-stone-900 mb-3">Select Dhikr</h3>
            <div className="space-y-2">
              {dhikrOptions.map((dhikr) => (
                <button
                  key={dhikr.name}
                  data-testid={`dhikr-option-${dhikr.name.toLowerCase().replace(/\s/g, '-')}`}
                  onClick={() => {
                    setSelectedDhikr(dhikr.name);
                    setCount(0);
                  }}
                  className={`w-full rounded-2xl p-4 border-2 transition-all duration-300 text-left ${
                    selectedDhikr === dhikr.name
                      ? 'bg-emerald-700 border-emerald-700 text-white'
                      : 'bg-white border-stone-200 text-stone-900 hover:border-emerald-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-playfair font-semibold text-lg">{dhikr.name}</h4>
                      <p className={`text-sm ${
                        selectedDhikr === dhikr.name ? 'text-white/80' : 'text-stone-600'
                      }`}>
                        {dhikr.meaning}
                      </p>
                    </div>
                    <span className={`text-sm font-semibold ${
                      selectedDhikr === dhikr.name ? 'text-white/80' : 'text-stone-500'
                    }`}>
                      Target: {dhikr.target}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Counter Display */}
          <div data-testid="counter-display" className="mb-8 bg-white rounded-3xl p-8 border border-stone-200 shadow-lg text-center fade-in">
            {/* Progress Ring */}
            <div className="relative w-64 h-64 mx-auto mb-6">
              <svg className="transform -rotate-90 w-64 h-64">
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  stroke="#E7E5E4"
                  strokeWidth="16"
                  fill="none"
                />
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  stroke="#047857"
                  strokeWidth="16"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 120}`}
                  strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="font-playfair text-7xl font-bold text-emerald-700">{count}</p>
                <p className="text-sm text-stone-600 mt-2">of {currentDhikr.target}</p>
              </div>
            </div>

            {/* Main Counter Button */}
            <button
              data-testid="increment-counter-button"
              onClick={incrementCount}
              className="w-full h-24 bg-gradient-to-br from-emerald-700 to-emerald-800 text-white rounded-3xl font-playfair text-2xl font-bold hover:from-emerald-800 hover:to-emerald-900 transition-all duration-300 active:scale-95 shadow-lg counter-button"
            >
              Tap to Count
            </button>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4 fade-in">
            <button
              data-testid="reset-counter-button"
              onClick={resetCount}
              className="flex items-center justify-center space-x-2 bg-white rounded-2xl p-4 border border-stone-200 text-stone-700 hover:border-stone-300 transition-all"
            >
              <RotateCcw className="w-5 h-5" />
              <span className="font-semibold">Reset</span>
            </button>
            <button
              data-testid="save-counter-button"
              onClick={saveCount}
              className="flex items-center justify-center space-x-2 bg-amber-600 rounded-2xl p-4 text-white hover:bg-amber-700 transition-all"
            >
              <Sparkles className="w-5 h-5" />
              <span className="font-semibold">Save</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default TasbihPage;