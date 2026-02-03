import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ScrollText, RefreshCw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HadithPage = () => {
  const [hadith, setHadith] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHadith();
  }, []);

  const fetchHadith = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/hadith`);
      setHadith(response.data.data);
    } catch (error) {
      console.error('Error fetching hadith:', error);
      toast.error('Failed to load hadith');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="hadith-page" className="min-h-screen p-6 pb-24">
      {/* Header */}
      <div className="mb-8 fade-in">
        <div className="flex items-center justify-between mb-2">
          <h1 className="font-playfair text-4xl font-bold text-stone-900">
            Hadith
          </h1>
          <button
            data-testid="refresh-hadith-button"
            onClick={fetchHadith}
            disabled={loading}
            className="w-10 h-10 rounded-full bg-emerald-700 text-white flex items-center justify-center hover:bg-emerald-800 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <p className="text-stone-600 text-sm">Sayings and teachings of Prophet Muhammad (PBUH)</p>
      </div>

      {/* Hadith Card */}
      {loading ? (
        <div data-testid="loading-state" className="flex items-center justify-center py-20">
          <Loader2 className="w-12 h-12 text-emerald-700 animate-spin" />
        </div>
      ) : hadith ? (
        <div data-testid="hadith-card" className="bg-white rounded-3xl p-8 border border-stone-200 shadow-lg fade-in">
          {/* Icon */}
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mb-6">
            <ScrollText className="w-8 h-8 text-emerald-700" />
          </div>

          {/* Hadith Text */}
          <div className="mb-6">
            <h3 className="font-playfair text-xl font-semibold text-stone-900 mb-4">Hadith Text</h3>
            <p className="text-stone-700 leading-relaxed text-lg">
              {hadith.hadith_english}
            </p>
          </div>

          {/* Metadata */}
          <div className="border-t border-stone-200 pt-6 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-600">Book</span>
              <span className="font-semibold text-stone-900">{hadith.header}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-600">Chapter</span>
              <span className="font-semibold text-stone-900">{hadith.chapter.chapterEnglish}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-600">Reference</span>
              <span className="font-semibold text-stone-900">{hadith.refno}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 rounded-2xl p-6 border border-amber-200 text-center">
          <p className="text-amber-900">No hadith available at the moment</p>
        </div>
      )}

      {/* Info Card */}
      <div className="mt-6 bg-emerald-50 rounded-2xl p-6 border border-emerald-100 fade-in">
        <h3 className="font-playfair text-lg font-semibold text-emerald-900 mb-2">About Hadith</h3>
        <p className="text-sm text-emerald-800 leading-relaxed">
          Hadith are the recorded sayings, actions, and approvals of Prophet Muhammad (peace be upon him). 
          They serve as an important source of Islamic guidance alongside the Quran.
        </p>
      </div>
    </div>
  );
};

export default HadithPage;