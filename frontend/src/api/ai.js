import api from './api';

/**
 * AI Recom    return data.choices?.[0]?.message?.content;
  } finally {
    clearTimeout(timeoutId);
  }
};

// Generate AI-powered movie recommendations (simplified)ation API calls
 */

// OpenRouter configuration (using same pattern as MovieDetails.jsx)
const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const AI_MODEL = "deepseek/deepseek-chat-v3.1"; // Same model as movie summarizer

// Direct OpenRouter API call (frontend approach)
const callOpenRouterAPI = async (prompt, systemMessage = "You are a helpful movie recommendation AI.") => {
  // Create AbortController for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 300000); // 5 minute timeout

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "HTTP-Referer": window.location.origin,
        "X-Title": "RedPill Movie Platform"
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [
          { role: "system", content: systemMessage },
          { role: "user", content: prompt }
        ],
        max_tokens: 500, // Reduced from 1000 to ensure complete response
        temperature: 0.7, // Slightly reduced for faster response
        top_p: 0.9,
        stream: false // Ensure streaming is disabled
      }),
      signal: controller.signal // Add abort signal
    });
    
    if (!response.ok) {
      throw new Error(`OpenRouter API failed: ${response.status}`);
    }
    
    const data = await response.json();
    return data.choices?.[0]?.message?.content;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Request timeout: The AI service took too long to respond');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
  
  if (!response.ok) {
    throw new Error(`OpenRouter API failed: ${response.status}`);
  }
  
  const data = await response.json();
  return data.choices?.[0]?.message?.content;
};

// Generate AI-powered movie recommendations (simplified)
export const generateAIRecommendations = async (preferences = {}) => {
  try {
    // Get different movies based on the prompt content
    let moviesResponse;
    const userPrompt = preferences.prompt?.toLowerCase() || '';
    
    // Try to get relevant movies based on prompt keywords  
    if (userPrompt.includes('horror') || userPrompt.includes('bhoy') || userPrompt.includes('scary')) {
      moviesResponse = await api.get('/films/search?genre=15&sort_by=popularity&order=desc'); // Horror genre ID
    } else if (userPrompt.includes('comedy') || userPrompt.includes('funny') || userPrompt.includes('hasi') || userPrompt.includes('mojার')) {
      moviesResponse = await api.get('/films/search?genre=10&sort_by=popularity&order=desc'); // Comedy genre ID
    } else if (userPrompt.includes('action') || userPrompt.includes('fight') || userPrompt.includes('যুদ্ধ')) {
      moviesResponse = await api.get('/films/search?genre=8&sort_by=popularity&order=desc'); // Action genre ID
    } else if (userPrompt.includes('romance') || userPrompt.includes('love') || userPrompt.includes('romantic') || userPrompt.includes('প্রেম') || userPrompt.includes('ভালোবাসা')) {
      moviesResponse = await api.get('/films/search?genre=11&sort_by=popularity&order=desc'); // Romance genre ID
    } else if (userPrompt.includes('drama') || userPrompt.includes('serious') || userPrompt.includes('emotional')) {
      moviesResponse = await api.get('/films/search?genre=1&sort_by=popularity&order=desc'); // Drama genre ID
    } else if (userPrompt.includes('animated') || userPrompt.includes('cartoon') || userPrompt.includes('animation')) {
      moviesResponse = await api.get('/films/search?genre=5&sort_by=popularity&order=desc'); // Animation genre ID
    } else {
      // For general requests, randomly choose between trending, top-rated, or mix
      const randomChoice = Math.floor(Math.random() * 3);
      if (randomChoice === 0) {
        moviesResponse = await api.get('/films/trending');
      } else if (randomChoice === 1) {
        moviesResponse = await api.get('/films/top-rated');
      } else {
        moviesResponse = await api.get('/recommended');
      }
    }
    
    // Extract movies from different response formats
    let movies = moviesResponse.data?.results || moviesResponse.data || [];
    
    if (movies.length === 0) {
      // Fallback to trending if no specific movies found
      const fallbackResponse = await api.get('/films/trending');
      movies = fallbackResponse.data || [];
    }
    
    // Shuffle the movies array to add more randomness
    const shuffledMovies = [...movies].sort(() => Math.random() - 0.5);

    // Reduce the number of movies sent to OpenRouter for faster response

    const prompt = `USER REQUEST: "${preferences.prompt || 'good movies'}"

INSTRUCTIONS:
1. Analyze user's mood
2. Recommend uplifting movies if they're sad
3. Match specific genres if mentioned
4. Pick from movies below, avoid repetition

Available movies:
${shuffledMovies.slice(0, 5).map(m => {
  const genres = m.genres?.map(g => g.name).join(', ') || 'Unknown';
  return `- ID: ${m.id} | TITLE: ${m.title} | YEAR: ${m.release_date ? new Date(m.release_date).getFullYear() : 'Unknown'} | GENRES: ${genres} | RATING: ${m.vote_average || 'N/A'}`;
}).join('\n')}

TASK: Select TOP 3 movies and provide basic info.

IMPORTANT: Return ONLY valid JSON. No markdown, no explanation.

{
  "recommendations": [
    {
      "film_id": 123,
      "explanation": "Brief explanation why this movie helps",
      "match_percentage": 90,
      "details": "Short plot summary",
      "quotes": ["One quote"],
      "cast_info": "Director and main stars",
      "fun_facts": ["One fact"]
    }
  ]
}`;
    
    // Call OpenRouter with comprehensive movie expert prompt
    const aiResponse = await callOpenRouterAPI(prompt, 
      "You are a comprehensive movie expert and emotional counselor. Not only do you recommend movies based on emotions, but you also provide detailed information about each film including plot details, famous quotes, cast information, director details, and interesting trivia. You have extensive knowledge of cinema history, memorable dialogues, behind-the-scenes facts, and cultural impact of movies. Always provide rich, detailed responses that give users complete information about recommended films."
    );
    
    // Parse and enhance recommendations
    const enhancedRecommendations = parseAIRecommendations(aiResponse, movies);
    // Only show movies that have a real AI explanation (not the generic fallback)
    const filtered = enhancedRecommendations.filter(
      m => m.ai_explanation && !m.ai_explanation.startsWith('Recommended based on your request')
    );
    return {
      data: {
        success: true,
        data: {
          recommendations: filtered.length > 0 ? filtered : []
        }
      }
    };
    
  } catch (error) {
    console.error('AI recommendation failed:', error);
    // Fallback to backend only
    return api.post('/ai-recommendations', preferences);
  }
};

/**
 * Helper functions for simple AI processing
 */

const parseAIRecommendations = (aiResponse, originalMovies) => {
  try {
    // More aggressive cleaning of the response
    let cleanResponse = aiResponse
      .replace(/```json|```/g, '')
      .replace(/```/g, '')
      .trim();
    
    // Remove any text before the first { and after the last }
    const firstBrace = cleanResponse.indexOf('{');
    const lastBrace = cleanResponse.lastIndexOf('}');
    
    if (firstBrace !== -1 && lastBrace !== -1) {
      cleanResponse = cleanResponse.substring(firstBrace, lastBrace + 1);
    }
    
    // Check if response is incomplete (missing closing braces)
    const openBraces = (cleanResponse.match(/\{/g) || []).length;
    const closeBraces = (cleanResponse.match(/\}/g) || []).length;
    
    if (openBraces > closeBraces) {
      console.log('Detected incomplete JSON response, attempting to fix...');
      // Add missing closing braces
      const missingBraces = openBraces - closeBraces;
      cleanResponse += '}]}'.repeat(Math.min(missingBraces, 3)); // Limit to prevent infinite braces
    }
    
    // Try to fix common JSON issues
    cleanResponse = cleanResponse
      .replace(/\n/g, ' ')  // Replace newlines with spaces
      .replace(/\r/g, ' ')  // Replace carriage returns
      .replace(/\t/g, ' ')  // Replace tabs
      .replace(/  +/g, ' ') // Replace multiple spaces with single space
      .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas
      .replace(/(["\w])\s*\n\s*(["\w])/g, '$1 $2'); // Fix broken strings across lines
    
    console.log('Cleaned AI response:', cleanResponse);
    
    const aiData = JSON.parse(cleanResponse);
    
    if (!aiData.recommendations) {
      console.log('No recommendations found in AI response');
      return originalMovies.slice(0, 5).map(movie => ({
        ...movie,
        ai_explanation: 'AI-recommended movie for you',
        ai_match_percentage: 80
      }));
    }
    
    // Create map of AI recommendations
    const aiMap = new Map();
    aiData.recommendations.forEach(rec => {
      aiMap.set(rec.film_id, rec);
    });
    
    // Only return movies that have real AI data
    const enhanced = originalMovies
      .map(movie => {
        const aiData = aiMap.get(movie.id);
        if (aiData) {
          return {
            ...movie,
            ai_explanation: aiData.explanation || 'AI-recommended for you',
            ai_match_percentage: aiData.match_percentage || 75,
            ai_details: aiData.details || movie.overview,
            ai_quotes: aiData.quotes || [],
            ai_cast_info: aiData.cast_info || 'Cast information available',
            ai_fun_facts: aiData.fun_facts || []
          };
        }
        return null;
      })
      .filter(Boolean);
    
    return enhanced.length > 0 ? enhanced.slice(0, 5) : originalMovies.slice(0, 3).map(movie => ({
      ...movie,
      ai_explanation: 'Recommended movie for your request',
      ai_match_percentage: 75
    }));
    
  } catch (error) {
    console.error('Failed to parse AI response:', error);
    console.log('Original AI response:', aiResponse);
    
    // Return fallback with basic movie data
    return originalMovies.slice(0, 3).map(movie => ({
      ...movie,
      ai_explanation: 'Recommended based on your request',
      ai_match_percentage: 75,
      ai_details: movie.overview || 'Great movie choice for you'
    }));
  }
};

/**
 * Fallback function when AI fails
 */
export const getFallbackRecommendations = () => {
  // Use existing recommendation endpoint as fallback
  return api.get('/recommended');
};