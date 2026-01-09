
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Song, ViewState } from './types';
import { INITIAL_K_SONGS, POINT_COLOR } from './constants';
import { searchSongs, getRecommendations } from './services/geminiService';
import { Icons } from './components/Icon';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.HOME);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [recommendations, setRecommendations] = useState<Song[]>([]);
  const [savedSongs, setSavedSongs] = useState<Song[]>([]);
  const [randomKSong, setRandomKSong] = useState<Song>(INITIAL_K_SONGS[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshingRecs, setIsRefreshingRecs] = useState(false);

  // Load saved songs from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('k_digging_saved');
    if (saved) setSavedSongs(JSON.parse(saved));
    pickRandomKSong();
  }, []);

  useEffect(() => {
    localStorage.setItem('k_digging_saved', JSON.stringify(savedSongs));
  }, [savedSongs]);

  const pickRandomKSong = () => {
    const randomIndex = Math.floor(Math.random() * INITIAL_K_SONGS.length);
    setRandomKSong(INITIAL_K_SONGS[randomIndex]);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsLoading(true);
    const results = await searchSongs(searchQuery);
    setSearchResults(results);
    setCurrentView(ViewState.SEARCH_RESULTS);
    setIsLoading(false);
  };

  const handleSelectSong = async (song: Song) => {
    setSelectedSong(song);
    setCurrentView(ViewState.DETAIL);
    setIsRefreshingRecs(true);
    const recs = await getRecommendations(song);
    setRecommendations(recs);
    setIsRefreshingRecs(false);
  };

  const refreshRecommendations = async () => {
    if (!selectedSong) return;
    setIsRefreshingRecs(true);
    const recs = await getRecommendations(selectedSong);
    setRecommendations(recs);
    setIsRefreshingRecs(false);
  };

  const toggleSaveSong = (song: Song) => {
    const isSaved = savedSongs.some(s => s.id === song.id);
    if (isSaved) {
      setSavedSongs(prev => prev.filter(s => s.id !== song.id));
    } else {
      setSavedSongs(prev => [...prev, song]);
    }
  };

  const isSongSaved = (id: string) => savedSongs.some(s => s.id === id);

  const copyToClipboard = (song: Song) => {
    const text = `${song.title} - ${song.artist}`;
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard: ' + text);
  };

  const handleHome = () => {
    pickRandomKSong();
    setCurrentView(ViewState.HOME);
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
        <h1 
          className="text-xl font-bold tracking-tighter cursor-pointer" 
          onClick={handleHome}
        >
          K-DIGGING
        </h1>
        <button 
          onClick={() => setCurrentView(ViewState.SAVED)}
          className="p-2 hover:bg-gray-50 rounded-full"
        >
          <Icons.Menu size={24} />
        </button>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-6">
        
        {/* Persistent Search Bar (Top Area) */}
        <div className="mb-8">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for a song or artist..."
              className="w-full glass-input px-6 py-4 rounded-full text-lg outline-none focus:border-[#9Ccee9] transition-all"
            />
            <button 
              type="submit" 
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full point-color-text hover:bg-gray-100"
            >
              <Icons.Search size={24} />
            </button>
          </form>
        </div>

        {/* View Routing */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 animate-pulse">
            <div className="w-12 h-12 border-4 point-color-border border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-500">Searching the global collection...</p>
          </div>
        ) : (
          <>
            {currentView === ViewState.HOME && (
              <div className="space-y-6">
                <div className="bg-black rounded-3xl overflow-hidden aspect-video relative group shadow-2xl">
                   {randomKSong.youtubeId ? (
                     <iframe 
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${randomKSong.youtubeId}?autoplay=0&rel=0`}
                        title={randomKSong.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
                   ) : (
                     <img src={randomKSong.thumbnail} className="w-full h-full object-cover" alt={randomKSong.title} />
                   )}
                </div>
                <div className="flex items-center justify-between px-2">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold">{randomKSong.title}</h2>
                    <p className="text-gray-500 text-lg">{randomKSong.artist}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <a 
                      href={randomKSong.youtubeMusicUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-3 bg-gray-50 hover:bg-gray-100 rounded-full point-color-text"
                    >
                      <Icons.Play size={24} />
                    </a>
                    <button 
                      onClick={() => toggleSaveSong(randomKSong)}
                      className={`p-3 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors`}
                    >
                      <Icons.Plus 
                        size={24} 
                        color={isSongSaved(randomKSong.id) ? POINT_COLOR : "currentColor"} 
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {currentView === ViewState.SEARCH_RESULTS && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <button onClick={handleHome} className="p-1 hover:bg-gray-100 rounded-full">
                    <Icons.Back size={20} />
                  </button>
                  <h3 className="font-semibold text-gray-400 uppercase text-xs tracking-widest">Search Results</h3>
                </div>
                {searchResults.map((song) => (
                  <div 
                    key={song.id} 
                    className="flex items-center p-3 hover:bg-gray-50 rounded-2xl cursor-pointer transition-colors border border-transparent hover:border-gray-100"
                    onClick={() => handleSelectSong(song)}
                  >
                    <img src={song.thumbnail} className="w-14 h-14 rounded-lg object-cover mr-4" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold truncate text-lg">{song.title}</h4>
                      <p className="text-sm text-gray-500 truncate">{song.artist} • {song.album} • {song.duration}</p>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleSaveSong(song); }}
                      className="p-2 ml-2"
                    >
                      <Icons.Plus size={20} color={isSongSaved(song.id) ? POINT_COLOR : "#ddd"} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {currentView === ViewState.DETAIL && selectedSong && (
              <div className="space-y-8 animate-in fade-in duration-500">
                <div className="text-center space-y-4">
                  <div className="relative inline-block">
                    <img 
                      src={selectedSong.thumbnail} 
                      className="w-64 h-64 mx-auto rounded-3xl object-cover shadow-xl" 
                      alt={selectedSong.title} 
                    />
                    <a 
                      href={selectedSong.youtubeMusicUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="absolute bottom-4 right-4 p-4 bg-white shadow-lg rounded-full point-color-text hover:scale-110 transition-transform"
                    >
                      <Icons.Play size={24} fill={POINT_COLOR} />
                    </a>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold">{selectedSong.title}</h2>
                    <p className="text-xl text-gray-600">{selectedSong.artist}</p>
                    <p className="text-sm text-gray-400 mt-1">{selectedSong.album} • {selectedSong.year}</p>
                  </div>
                  <div className="flex justify-center gap-4">
                    <button 
                      onClick={() => toggleSaveSong(selectedSong)}
                      className="flex items-center gap-2 px-6 py-2 border rounded-full hover:bg-gray-50 transition-colors"
                    >
                      <Icons.Plus size={18} color={isSongSaved(selectedSong.id) ? POINT_COLOR : "currentColor"} />
                      <span>{isSongSaved(selectedSong.id) ? 'Saved' : 'Save Song'}</span>
                    </button>
                  </div>
                </div>

                <div className="h-px bg-gray-100 w-full" />

                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-lg">Recommended for you</h3>
                    <button 
                      onClick={refreshRecommendations}
                      disabled={isRefreshingRecs}
                      className="flex items-center gap-2 text-sm text-gray-500 hover:point-color-text disabled:opacity-50"
                    >
                      <Icons.Refresh size={16} className={isRefreshingRecs ? 'animate-spin' : ''} />
                      Refresh
                    </button>
                  </div>

                  <div className="space-y-4">
                    {recommendations.map((song) => (
                      <div 
                        key={song.id} 
                        className="flex items-center p-2 hover:bg-gray-50 rounded-xl transition-colors group cursor-pointer"
                        onClick={() => handleSelectSong(song)}
                      >
                        <img src={song.thumbnail} className="w-12 h-12 rounded-lg object-cover mr-4" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold truncate">{song.title}</h4>
                          <p className="text-xs text-gray-400 truncate">{song.artist}</p>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <a 
                            href={song.youtubeMusicUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-2 point-color-text"
                          >
                            <Icons.Play size={18} />
                          </a>
                          <button 
                            onClick={(e) => { e.stopPropagation(); toggleSaveSong(song); }}
                            className="p-2"
                          >
                            <Icons.Plus size={18} color={isSongSaved(song.id) ? POINT_COLOR : "#ddd"} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentView === ViewState.SAVED && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <button onClick={handleHome} className="p-1 hover:bg-gray-100 rounded-full">
                    <Icons.Back size={20} />
                  </button>
                  <h3 className="font-bold text-xl">Saved Digs</h3>
                </div>

                {savedSongs.length === 0 ? (
                  <div className="py-20 text-center text-gray-400">
                    <Icons.Music size={48} className="mx-auto mb-4 opacity-20" />
                    <p>No songs saved yet. Start digging!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {savedSongs.map((song) => (
                      <div 
                        key={song.id} 
                        className="flex items-center p-3 border border-gray-100 rounded-2xl hover:border-[#9Ccee9] transition-all cursor-pointer group"
                        onClick={() => copyToClipboard(song)}
                      >
                        <img src={song.thumbnail} className="w-12 h-12 rounded-lg object-cover mr-4" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold truncate">{song.title}</h4>
                          <p className="text-xs text-gray-500 truncate">{song.artist}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <a 
                            href={song.youtubeMusicUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-2 point-color-text hover:bg-blue-50 rounded-full"
                          >
                            <Icons.Play size={20} />
                          </a>
                          <button 
                            onClick={(e) => { e.stopPropagation(); toggleSaveSong(song); }}
                            className="p-2 text-gray-300 hover:text-red-400 rounded-full"
                          >
                            <Icons.Trash size={20} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-xs text-gray-400 text-center mt-8">Click a song to copy its title & artist.</p>
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer Info */}
      <footer className="py-10 text-center text-gray-300 text-xs">
        <p>© 2024 K-DIGGING. Powered by Gemini API.</p>
      </footer>
    </div>
  );
};

export default App;
