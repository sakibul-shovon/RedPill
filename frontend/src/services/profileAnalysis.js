const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;

// Analyze user profile based on their movie preferences
export async function analyzeUserProfile(userData) {
  try {
    console.log("🎭 Analyzing user profile...", userData.name);
    
    // Prepare user data for analysis
    const watchlist = userData.watchlist || [];
    const watchedList = userData.watchedMovies || [];
    const reviews = userData.reviews || [];
    
    // Create analysis prompt
    const prompt = `
Analyze this user's movie preferences and personality based on their movie choices, watchlist, and reviews:

USER: ${userData.name}

WATCHLIST (${watchlist.length} movies):
${watchlist.slice(0, 10).map(movie => `- ${movie.title} (${movie.release_date?.slice(0,4)}) - ${movie.genres?.map(g => g.name).join(', ')}`).join('\n')}

WATCHED MOVIES (${watchedList.length} movies):
${watchedList.slice(0, 10).map(movie => `- ${movie.title} (${movie.release_date?.slice(0,4)}) - ${movie.genres?.map(g => g.name).join(', ')}`).join('\n')}

REVIEWS (${reviews.length} reviews):
${reviews.slice(0, 5).map(review => `- ${review.movie_title}: "${review.content}" (Rating: ${review.rating}/10)`).join('\n')}

Based on this data, provide a personality analysis in the following JSON format:
{
  "personality_type": "Movie Enthusiast/Casual Viewer/Genre Specialist/etc.",
  "favorite_genres": ["Genre1", "Genre2", "Genre3"],
  "viewing_patterns": "Description of their viewing habits",
  "taste_analysis": "Analysis of their movie taste and preferences",
  "personality_traits": ["Trait1", "Trait2", "Trait3"],
  "recommendations": "What type of movies they might enjoy next",
  "compatibility_score": 85,
  "summary": "A brief summary of this person as a movie lover"
}

Important: Return ONLY valid JSON, no markdown or extra text.
`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`,
        "HTTP-Referer": window.location.origin,
        "X-Title": "RedPill Movie Platform"
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-chat-v3.1",
        messages: [
          {
            role: "system",
            content: "You are an expert movie psychologist who can analyze people's personalities based on their movie preferences, watchlists, and reviews. You understand how movie choices reflect personality traits, emotional preferences, and lifestyle patterns."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.choices?.[0]?.message?.content) {
      throw new Error("Invalid API response");
    }

    // Parse AI response
    const analysisText = data.choices[0].message.content;
    
    try {
      // Clean and parse JSON
      const cleanResponse = analysisText
        .replace(/```json|```/g, '')
        .trim();
      
      const analysis = JSON.parse(cleanResponse);
      
      console.log("✅ Profile analysis completed:", analysis);
      return analysis;
      
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      return generateFallbackAnalysis(userData);
    }

  } catch (error) {
    console.error("Profile analysis error:", error);
    return generateFallbackAnalysis(userData);
  }
}

// Fallback analysis when AI fails
function generateFallbackAnalysis(userData) {
  const watchlist = userData.watchlist || [];
  const watchedList = userData.watchedMovies || [];
  const reviews = userData.reviews || [];
  
  // Basic genre analysis
  const allGenres = [...watchlist, ...watchedList].flatMap(movie => movie.genres?.map(g => g.name) || []);
  const genreCount = {};
  allGenres.forEach(genre => {
    genreCount[genre] = (genreCount[genre] || 0) + 1;
  });
  
  const topGenres = Object.entries(genreCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([genre]) => genre);

  const totalMovies = watchlist.length + watchedList.length;
  let personalityType = "Movie Enthusiast";
  
  if (totalMovies < 10) {
    personalityType = "Casual Viewer";
  } else if (totalMovies > 50) {
    personalityType = "Movie Buff";
  }

  return {
    personality_type: personalityType,
    favorite_genres: topGenres.length > 0 ? topGenres : ["Drama", "Action", "Comedy"],
    viewing_patterns: `Has ${watchedList.length} watched movies and ${watchlist.length} movies in watchlist`,
    taste_analysis: `Shows interest in ${topGenres.join(', ') || 'various genres'} with ${reviews.length} reviews written`,
    personality_traits: ["Movie Lover", "Thoughtful Viewer", "Genre Explorer"],
    recommendations: "Based on their preferences, they might enjoy similar movies in their favorite genres",
    compatibility_score: Math.min(85, totalMovies * 2),
    summary: `A ${personalityType.toLowerCase()} who enjoys ${topGenres[0] || 'various'} movies and has built a collection of ${totalMovies} movies`
  };
}