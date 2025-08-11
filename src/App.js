import React, { useState, useEffect } from 'react';
import { Search, Star, Bookmark, BookmarkCheck, Play, Calendar, Clock, Users, Filter, Loader, AlertCircle, X } from 'lucide-react';

const MovieVault = () => {
  const [movies, setMovies] = useState([]);
  const [tvShows, setTvShows] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [activeTab, setActiveTab] = useState('movies');
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [genres, setGenres] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  //random comment ignore

  const API_KEY = '8265bd1679663a7ea12ac168da84d2e8'; // TMDb API key
  const BASE_URL = 'https://api.themoviedb.org/3';
  const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

  // Fetch initial data
  useEffect(() => {
    fetchInitialData();
  }, []);

  // Handle search
  useEffect(() => {
    if (searchQuery.length > 2) {
      handleSearch();
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  }, [searchQuery]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [moviesRes, tvRes, genresRes] = await Promise.all([
        fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}`),
        fetch(`${BASE_URL}/tv/popular?api_key=${API_KEY}`),
        fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}`)
      ]);

      if (!moviesRes.ok || !tvRes.ok || !genresRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const [moviesData, tvData, genresData] = await Promise.all([
        moviesRes.json(),
        tvRes.json(),
        genresRes.json()
      ]);

      setMovies(moviesData.results || []);
      setTvShows(tvData.results || []);
      setGenres(genresData.genres || []);
    } catch (err) {
      setError('Failed to load content. Please try again later.');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    try {
      setIsSearching(true);
      const endpoint = activeTab === 'movies' ? 'movie' : 'tv';
      const response = await fetch(`${BASE_URL}/search/${endpoint}?api_key=${API_KEY}&query=${encodeURIComponent(searchQuery)}`);
      
      if (!response.ok) throw new Error('Search failed');
      
      const data = await response.json();
      setSearchResults(data.results || []);
    } catch (err) {
      console.error('Search error:', err);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const toggleBookmark = (item) => {
    const itemWithType = { ...item, type: activeTab };
    const isBookmarked = bookmarks.some(b => b.id === item.id && b.type === activeTab);
    
    if (isBookmarked) {
      setBookmarks(bookmarks.filter(b => !(b.id === item.id && b.type === activeTab)));
    } else {
      setBookmarks([...bookmarks, itemWithType]);
    }
  };

  const isBookmarked = (item) => {
    return bookmarks.some(b => b.id === item.id && b.type === activeTab);
  };

  const getDisplayData = () => {
    if (searchQuery && searchResults.length > 0) {
      return searchResults;
    }
    
    let data = activeTab === 'movies' ? movies : tvShows;
    
    if (selectedGenre) {
      data = data.filter(item => item.genre_ids && item.genre_ids.includes(parseInt(selectedGenre)));
    }
    
    return data;
  };

  const getTitle = (item) => {
    return item.title || item.name || 'Unknown Title';
  };

  const getReleaseDate = (item) => {
    return item.release_date || item.first_air_date || '';
  };

  const openModal = async (item) => {
    try {
      const endpoint = activeTab === 'movies' ? 'movie' : 'tv';
      const [detailsRes, creditsRes] = await Promise.all([
        fetch(`${BASE_URL}/${endpoint}/${item.id}?api_key=${API_KEY}&append_to_response=videos`),
        fetch(`${BASE_URL}/${endpoint}/${item.id}/credits?api_key=${API_KEY}`)
      ]);

      const [details, credits] = await Promise.all([
        detailsRes.json(),
        creditsRes.json()
      ]);

      setSelectedItem({
        ...item,
        details,
        cast: credits.cast?.slice(0, 8) || [],
        trailer: details.videos?.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube')
      });
    } catch (err) {
      console.error('Error fetching details:', err);
      setSelectedItem({ ...item, details: null, cast: [], trailer: null });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <div className="text-center text-white">
          <Loader className="w-12 h-12 animate-spin mx-auto mb-4" />
          <p className="text-xl">Loading MovieVault...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
        <div className="text-center text-white">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-xl mb-4">{error}</p>
          <button
            onClick={fetchInitialData}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-md border-b border-purple-500/20 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              🎬 MovieVault
            </h1>
            <div className="text-sm text-purple-300">
              {bookmarks.length} bookmarks
            </div>
          </div>
          
          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for movies and TV shows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/10 backdrop-blur-sm border border-purple-500/30 rounded-lg focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
            />
            {isSearching && (
              <Loader className="absolute right-3 top-3 w-5 h-5 animate-spin text-purple-400" />
            )}
          </div>
          
          {/* Tabs and Filters */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('movies')}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  activeTab === 'movies'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-white/10 text-purple-300 hover:bg-white/20'
                }`}
              >
                Movies
              </button>
              <button
                onClick={() => setActiveTab('tv')}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  activeTab === 'tv'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-white/10 text-purple-300 hover:bg-white/20'
                }`}
              >
                TV Shows
              </button>
              <button
                onClick={() => setActiveTab('bookmarks')}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  activeTab === 'bookmarks'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-white/10 text-purple-300 hover:bg-white/20'
                }`}
              >
                Bookmarks
              </button>
            </div>
            
            {activeTab !== 'bookmarks' && (
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  className="bg-white/10 border border-purple-500/30 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-purple-400"
                >
                  <option value="">All Genres</option>
                  {genres.map(genre => (
                    <option key={genre.id} value={genre.id} className="text-black">
                      {genre.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {activeTab === 'bookmarks' ? (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-center">Your Bookmarks</h2>
            {bookmarks.length === 0 ? (
              <div className="text-center text-gray-400 py-12">
                <Bookmark className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">No bookmarks yet</p>
                <p>Start bookmarking your favorite movies and TV shows!</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {bookmarks.map(item => (
                  <MovieCard
                    key={`${item.id}-${item.type}`}
                    item={item}
                    isBookmarked={true}
                    onToggleBookmark={toggleBookmark}
                    onOpenModal={() => {
                      setActiveTab(item.type);
                      openModal(item);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-center">
              {searchQuery ? `Search Results for "${searchQuery}"` : 
               activeTab === 'movies' ? 'Popular Movies' : 'Popular TV Shows'}
            </h2>
            
            {getDisplayData().length === 0 ? (
              <div className="text-center text-gray-400 py-12">
                <AlertCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-xl">No results found</p>
                <p>Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {getDisplayData().map(item => (
                  <MovieCard
                    key={item.id}
                    item={item}
                    isBookmarked={isBookmarked(item)}
                    onToggleBookmark={toggleBookmark}
                    onOpenModal={() => openModal(item)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal */}
      {selectedItem && (
        <MovieModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          isBookmarked={isBookmarked(selectedItem)}
          onToggleBookmark={toggleBookmark}
        />
      )}
    </div>
  );
};

const MovieCard = ({ item, isBookmarked, onToggleBookmark, onOpenModal }) => {
  const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
  
  return (
    <div className="group relative bg-gradient-to-b from-gray-800/50 to-gray-900/80 rounded-xl overflow-hidden backdrop-blur-sm border border-purple-500/20 hover:border-purple-400/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20">
      <div className="aspect-[2/3] relative overflow-hidden">
        <img
          src={item.poster_path ? `${IMAGE_BASE_URL}${item.poster_path}` : '/api/placeholder/300/450'}
          alt={item.title || item.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Rating Badge */}
        {item.vote_average > 0 && (
          <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
            <Star className="w-3 h-3 text-yellow-400 fill-current" />
            <span className="text-xs font-semibold">{item.vote_average.toFixed(1)}</span>
          </div>
        )}
        
        {/* Bookmark Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(item);
          }}
          className="absolute top-2 right-2 p-2 bg-black/70 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-black/90 hover:scale-110"
        >
          {isBookmarked ? (
            <BookmarkCheck className="w-4 h-4 text-purple-400" />
          ) : (
            <Bookmark className="w-4 h-4 text-white" />
          )}
        </button>
        
        {/* Play Button */}
        <button
          onClick={onOpenModal}
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        >
          <div className="bg-purple-600/90 backdrop-blur-sm rounded-full p-4 hover:bg-purple-500 transition-colors transform hover:scale-110">
            <Play className="w-6 h-6 text-white fill-current" />
          </div>
        </button>
      </div>
      
      <div className="p-3">
        <h3 className="font-semibold text-sm leading-tight line-clamp-2 mb-1">
          {item.title || item.name}
        </h3>
        <p className="text-xs text-gray-400">
          {item.release_date || item.first_air_date ? new Date(item.release_date || item.first_air_date).getFullYear() : 'N/A'}
        </p>
      </div>
    </div>
  );
};

const MovieModal = ({ item, onClose, isBookmarked, onToggleBookmark }) => {
  const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
  const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/w1280';
  
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-purple-500/30">
        {/* Header */}
        <div className="relative">
          {item.details?.backdrop_path && (
            <img
              src={`${BACKDROP_BASE_URL}${item.details.backdrop_path}`}
              alt=""
              className="w-full h-64 object-cover rounded-t-2xl"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent rounded-t-2xl" />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/70 backdrop-blur-sm rounded-full hover:bg-black/90 transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
          
          <div className="absolute bottom-4 left-4 right-4">
            <h2 className="text-3xl font-bold mb-2">{item.title || item.name}</h2>
            <div className="flex items-center gap-4 text-sm text-gray-300">
              {item.vote_average > 0 && (
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span>{item.vote_average.toFixed(1)}/10</span>
                </div>
              )}
              {(item.release_date || item.first_air_date) && (
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(item.release_date || item.first_air_date).getFullYear()}</span>
                </div>
              )}
              {item.details?.runtime && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{item.details.runtime} min</span>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Content */}
        <div className="p-6">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="lg:w-1/3">
              <img
                src={item.poster_path ? `${IMAGE_BASE_URL}${item.poster_path}` : '/api/placeholder/300/450'}
                alt={item.title || item.name}
                className="w-full max-w-xs mx-auto rounded-lg shadow-lg"
              />
            </div>
            
            <div className="lg:w-2/3">
              {/* Actions */}
              <div className="flex gap-3 mb-6">
                {item.trailer && (
                  <a
                    href={`https://youtube.com/watch?v=${item.trailer.key}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Watch Trailer
                  </a>
                )}
                <button
                  onClick={() => onToggleBookmark(item)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    isBookmarked 
                      ? 'bg-purple-600 hover:bg-purple-700 text-white'
                      : 'bg-gray-700 hover:bg-gray-600 text-white'
                  }`}
                >
                  {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
              </div>
              
              {/* Overview */}
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-3">Overview</h3>
                <p className="text-gray-300 leading-relaxed">
                  {item.overview || 'No overview available.'}
                </p>
              </div>
              
              {/* Genres */}
              {item.details?.genres && item.details.genres.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-3">Genres</h3>
                  <div className="flex flex-wrap gap-2">
                    {item.details.genres.map(genre => (
                      <span
                        key={genre.id}
                        className="px-3 py-1 bg-purple-600/30 text-purple-300 rounded-full text-sm border border-purple-500/30"
                      >
                        {genre.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Cast */}
              {item.cast && item.cast.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Cast
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {item.cast.map(actor => (
                      <div key={actor.id} className="text-center">
                        <img
                          src={actor.profile_path ? `${IMAGE_BASE_URL}${actor.profile_path}` : '/api/placeholder/150/225'}
                          alt={actor.name}
                          className="w-16 h-16 rounded-full object-cover mx-auto mb-2"
                        />
                        <p className="text-sm font-medium">{actor.name}</p>
                        <p className="text-xs text-gray-400">{actor.character}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieVault;