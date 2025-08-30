import React, { useState, useEffect, useCallback } from "react";
import MovieList from "./components/MovieList";
import SearchBar from "./components/SearchBar";
import Filters from "./components/Filters";
import BackToTop from "./components/BackToTop";
import { useDebounce } from "./hooks/useDebounce";
import { useThrottle } from "./hooks/useThrottle";
import { MyFilter } from "./utils/MyFilter";

const API_KEY = process.env.REACT_APP_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

const categories = [
  { label: "Now Playing", value: "now_playing" },
  { label: "Popular", value: "popular" },
  { label: "Top Rated", value: "top_rated" },
  { label: "Upcoming", value: "upcoming" },
];

function App() {
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("now_playing");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState("");
  const [selectedYear, setSelectedYear] = useState("");

  const [lastSearches, setLastSearches] = useState(() => {
    const saved = localStorage.getItem("lastSearches");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    async function fetchGenres() {
      try {
        const res = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=en-US`);
        const data = await res.json();
        setGenres(data.genres || []);
      } catch (err) {
        console.error("Failed to fetch genres", err);
      }
    }
    fetchGenres();
  }, []);

  const fetchMovies = useCallback(
    async (pageNum = 1, reset = false) => {
      setLoading(true);
      setError(null);

      try {
        let url = "";
        if (debouncedSearchTerm) {
          url = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=en-US&query=${encodeURIComponent(
            debouncedSearchTerm
          )}&page=${pageNum}&include_adult=false`;
        } else {
          url = `${BASE_URL}/movie/${category}?api_key=${API_KEY}&language=en-US&page=${pageNum}`;
        }

        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch movies");
        const data = await res.json();

        setMovies((prev) => (reset ? data.results : [...prev, ...data.results]));
        setPage(pageNum);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [category, debouncedSearchTerm]
  );

  useEffect(() => {
    fetchMovies(1, true);
  }, [category, debouncedSearchTerm, fetchMovies]);

  useEffect(() => {
    if (debouncedSearchTerm.trim() === "") return;

    setLastSearches((prev) => {
      const newSearches = [debouncedSearchTerm, ...prev.filter((s) => s !== debouncedSearchTerm)];
      if (newSearches.length > 5) newSearches.pop();
      localStorage.setItem("lastSearches", JSON.stringify(newSearches));
      return newSearches;
    });
  }, [debouncedSearchTerm]);

  const throttledHandleScroll = useThrottle(() => {
    if (
      window.innerHeight + window.scrollY >= document.body.offsetHeight - 500 &&
      !loading &&
      !error
    ) {
      fetchMovies(page + 1);
    }
  }, 300);
  useEffect(() => {
    window.addEventListener("scroll", throttledHandleScroll);
    return () => window.removeEventListener("scroll", throttledHandleScroll);
  }, [throttledHandleScroll]);

  const filteredMovies = MyFilter(movies, (movie) => {
    let genreMatch = true;
    let yearMatch = true;

    if (selectedGenre) {
      genreMatch = movie.genre_ids.includes(Number(selectedGenre));
    }

    if (selectedYear) {
      yearMatch = movie.release_date && movie.release_date.startsWith(selectedYear);
    }

    return genreMatch && yearMatch;
  });

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-blue-600 text-white p-4 flex flex-col items-center gap-4">
        <h1 className="text-3xl font-bold">Movie Explorer</h1>
        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-5xl items-center justify-center">
          <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
          <Filters
            categories={categories}
            selectedCategory={category}
            setSelectedCategory={setCategory}
            genres={genres}
            selectedGenre={selectedGenre}
            setSelectedGenre={setSelectedGenre}
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
          />
        </div>
        
        {lastSearches.length > 0 && (
          <div className="flex gap-2 flex-wrap justify-center max-w-5xl">
            {lastSearches.map((search, idx) => (
              <button
                key={idx}
                onClick={() => setSearchTerm(search)}
                className="bg-white text-blue-600 px-3 py-1 rounded shadow hover:bg-blue-100 transition"
              >
                {search}
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto p-4">
        {error && <p className="text-center text-red-600 my-4">{error}</p>}
        {loading && page === 1 && <p className="text-center my-4">Loading movies...</p>}

        <MovieList movies={filteredMovies} />

        {loading && page > 1 && <p className="text-center my-4">Loading more movies...</p>}
      </main>

      <BackToTop />
    </div>
  );
}

export default App;
