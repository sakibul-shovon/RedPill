import { useState } from "react";
import { motion } from "framer-motion";
import { generateAIRecommendations } from "../api/ai";
import { isLoggedIn } from "../utils/auth";

export default function AIRecommendations() {
  const [prompt, setPrompt] = useState("");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGetRecommendations = async () => {
    if (!isLoggedIn()) {
      setError("Please login to get recommendations");
      return;
    }

    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await generateAIRecommendations({ prompt: prompt.trim() });
      
      if (response.data?.success) {
        setMovies(response.data.data.recommendations || []);
      } else {
        setError('Failed to get recommendations');
      }
    } catch (error) {
      console.error('AI recommendation failed:', error);
      setError('Failed to get recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-white text-gray-900 dark:bg-black dark:text-gray-200">
      <div className="max-w-4xl mx-auto px-6 py-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">AI Movie Recommendations</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Tell me what you want to watch and I'll find the perfect movies for you
          </p>
        </div>

        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-6 mb-6">
          <label className="block text-sm font-medium mb-3">
            What kind of movies are you looking for?
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Example: I want something funny and light-hearted... / আজ রাতে কিছু মজার মুভি দেখতে চাই..."
            className="w-full h-24 px-4 py-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500"
          />
          
          <div className="flex justify-between items-center mt-4">
            <span className="text-xs text-gray-500">✨ Supports Bengali and English</span>
            <button
              onClick={handleGetRecommendations}
              disabled={loading || !prompt.trim()}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg"
            >
              {loading ? "Finding movies..." : "Get Recommendations"}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {movies.length > 0 && (
          <div className="space-y-8">
            {movies.map((movie) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden"
              >
                <div className="md:flex">
                  {/* Movie Poster */}
                  <div className="md:w-48 md:flex-shrink-0">
                    <div className="h-72 md:h-full bg-gray-200">
                      <img
                        src={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : "/images/no-image-300x450.png"}
                        alt={movie.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  
                  {/* Movie Details */}
                  <div className="p-6 flex-1">
                    {/* Title and Rating */}
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {movie.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-yellow-500">★ {Number(movie.rating || movie.vote_average || 0).toFixed(1)}</span>
                        {movie.ai_match_percentage && (
                          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                            {movie.ai_match_percentage}% Match
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {movie.year || (movie.release_date ? new Date(movie.release_date).getFullYear() : '')}
                    </p>
                    
                    {/* AI Explanation */}
                    {movie.ai_explanation && (
                      <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-1">Why This Movie?</h4>
                        <p className="text-sm text-blue-700 dark:text-blue-300">{movie.ai_explanation}</p>
                      </div>
                    )}
                    
                    {/* Movie Details */}
                    {movie.ai_details && (
                      <div className="mb-4">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-1">About the Movie</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{movie.ai_details}</p>
                      </div>
                    )}
                    
                    {/* Cast Information */}
                    {movie.ai_cast_info && (
                      <div className="mb-4">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-1">Cast & Crew</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{movie.ai_cast_info}</p>
                      </div>
                    )}
                    
                    {/* Famous Quotes */}
                    {movie.ai_quotes && movie.ai_quotes.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Memorable Quotes</h4>
                        <div className="space-y-2">
                          {movie.ai_quotes.map((quote, index) => (
                            <blockquote key={index} className="text-sm italic text-gray-600 dark:text-gray-400 border-l-4 border-gray-300 pl-3">
                              "{quote}"
                            </blockquote>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Fun Facts */}
                    {movie.ai_fun_facts && movie.ai_fun_facts.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Fun Facts</h4>
                        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                          {movie.ai_fun_facts.map((fact, index) => (
                            <li key={index} className="flex items-start">
                              <span className="text-blue-500 mr-2">•</span>
                              {fact}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && movies.length === 0 && !error && (
          <div className="text-center py-12">
            <p className="text-gray-500">Enter a prompt above to get AI-powered movie recommendations</p>
          </div>
        )}
      </div>
    </div>
  );
}