import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, ChevronRight, Bookmark, BookmarkCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const QuranPage = () => {
  const [chapters, setChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [verses, setVerses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingVerses, setLoadingVerses] = useState(false);
  const [bookmarks, setBookmarks] = useState([]);

  useEffect(() => {
    fetchChapters();
    fetchBookmarks();
  }, []);

  const fetchChapters = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/quran/chapters`);
      setChapters(response.data.chapters || []);
    } catch (error) {
      console.error('Error fetching chapters:', error);
      toast.error('Failed to load Quran chapters');
    } finally {
      setLoading(false);
    }
  };

  const fetchVerses = async (chapterId) => {
    try {
      setLoadingVerses(true);
      const response = await axios.get(`${API}/quran/verses/${chapterId}`);
      setVerses(response.data.verses || []);
      setSelectedChapter(chapters.find(ch => ch.id === chapterId));
    } catch (error) {
      console.error('Error fetching verses:', error);
      toast.error('Failed to load verses');
    } finally {
      setLoadingVerses(false);
    }
  };

  const fetchBookmarks = async () => {
    try {
      const response = await axios.get(`${API}/bookmarks`);
      setBookmarks(response.data || []);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
    }
  };

  const toggleBookmark = async (verse) => {
    const isBookmarked = bookmarks.some(
      b => b.surah_number === selectedChapter.id && b.verse_number === verse.verse_number
    );

    if (isBookmarked) {
      const bookmark = bookmarks.find(
        b => b.surah_number === selectedChapter.id && b.verse_number === verse.verse_number
      );
      try {
        await axios.delete(`${API}/bookmarks/${bookmark.id}`);
        setBookmarks(bookmarks.filter(b => b.id !== bookmark.id));
        toast.success('Bookmark removed');
      } catch (error) {
        toast.error('Failed to remove bookmark');
      }
    } else {
      try {
        const response = await axios.post(`${API}/bookmarks`, {
          surah_number: selectedChapter.id,
          verse_number: verse.verse_number,
          surah_name: selectedChapter.name_simple
        });
        setBookmarks([...bookmarks, response.data]);
        toast.success('Verse bookmarked');
      } catch (error) {
        toast.error('Failed to add bookmark');
      }
    }
  };

  const isVerseBookmarked = (verse) => {
    return bookmarks.some(
      b => b.surah_number === selectedChapter?.id && b.verse_number === verse.verse_number
    );
  };

  if (loading) {
    return (
      <div data-testid="loading-state" className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-700"></div>
      </div>
    );
  }

  if (selectedChapter) {
    return (
      <div data-testid="quran-verses-view" className="min-h-screen p-6 pb-24">
        {/* Header */}
        <div className="mb-6">
          <button
            data-testid="back-to-chapters-button"
            onClick={() => {
              setSelectedChapter(null);
              setVerses([]);
            }}
            className="text-emerald-700 text-sm mb-4 flex items-center hover:underline"
          >
            ← Back to Chapters
          </button>
          <div className="bg-gradient-to-br from-emerald-700 to-emerald-800 rounded-3xl p-6 text-white">
            <h1 className="font-playfair text-3xl font-bold mb-1">{selectedChapter.name_simple}</h1>
            <p className="text-white/90 text-sm">
              {selectedChapter.translated_name.name} • {selectedChapter.verses_count} verses
            </p>
          </div>
        </div>

        {/* Verses */}
        {loadingVerses ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-emerald-700 animate-spin" />
          </div>
        ) : (
          <div data-testid="verses-list" className="space-y-6">
            {verses.map((verse) => (
              <div
                key={verse.id}
                data-testid={`verse-${verse.verse_number}`}
                className="bg-white rounded-2xl p-6 border border-stone-200 fade-in"
              >
                {/* Verse Number and Bookmark */}
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
                    <span className="font-manrope font-semibold text-emerald-700">
                      {verse.verse_number}
                    </span>
                  </div>
                  <button
                    data-testid={`bookmark-verse-${verse.verse_number}`}
                    onClick={() => toggleBookmark(verse)}
                    className="text-stone-400 hover:text-emerald-700 transition-colors"
                  >
                    {isVerseBookmarked(verse) ? (
                      <BookmarkCheck className="w-5 h-5 text-emerald-700 fill-emerald-700" />
                    ) : (
                      <Bookmark className="w-5 h-5" />
                    )}
                  </button>
                </div>

                {/* Arabic Text */}
                <div className="mb-4 arabic-text text-stone-900 leading-loose">
                  {verse.text_uthmani}
                </div>

                {/* Translation */}
                {verse.translations && verse.translations[0] && (
                  <div className="border-t border-stone-100 pt-4">
                    <p className="text-stone-700 leading-relaxed">
                      {verse.translations[0].text}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div data-testid="quran-page" className="min-h-screen p-6 pb-24">
      {/* Header */}
      <div className="mb-8 fade-in">
        <h1 className="font-playfair text-4xl font-bold text-stone-900 mb-2">
          The Holy Quran
        </h1>
        <p className="text-stone-600 text-sm">Read and explore the divine scripture</p>
      </div>

      {/* Chapters List */}
      <div data-testid="chapters-list" className="space-y-3 fade-in">
        {chapters.map((chapter) => (
          <button
            key={chapter.id}
            data-testid={`chapter-${chapter.id}`}
            onClick={() => fetchVerses(chapter.id)}
            className="w-full bg-white rounded-2xl p-4 border border-stone-200 hover:border-emerald-700 transition-all duration-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <span className="font-manrope font-bold text-emerald-700">{chapter.id}</span>
                </div>
                <div className="text-left">
                  <h3 className="font-playfair font-semibold text-lg text-stone-900">
                    {chapter.name_simple}
                  </h3>
                  <p className="text-sm text-stone-600">
                    {chapter.translated_name.name} • {chapter.verses_count} verses
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-stone-400" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuranPage;