import api from './api';

/**
 * AI Recommendation API calls
 */

// OpenRouter configuration (using same pattern as MovieDetails.jsx)
const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const AI_MODEL = "deepseek/deepseek-chat-v3.1"; // Same model as movie summarizer

// Direct OpenRouter API call (frontend approach)
const callOpenRouterAPI = async (prompt, systemMessage = "You are a helpful movie recommendation AI.") => {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: [
        { role: "system", content: systemMessage },
        { role: "user", content: prompt }
      ],
      max_tokens: 2000,
      temperature: 0.8, // Increased for more variety
      top_p: 0.9, // Added for more randomness
      headers: {
        "HTTP-Referer": window.location.origin,
        "X-Title": "RedPill Movie Platform"
      }
    })
  });
  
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
    
    // Build improved AI prompt with mood analysis
    const prompt = `USER REQUEST: "${preferences.prompt || 'good movies'}"

INSTRUCTIONS FOR AI:
1. First analyze the user's emotional state and mood from their text
2. If they express sadness, depression, or bad mood - recommend uplifting, feel-good, or comfort movies
3. If they want specific genres, prioritize those strictly
4. If they're vague, recommend based on their emotional needs
5. Always explain how the movie will help their current mood
6. Generate DIFFERENT recommendations each time, even for similar prompts
7. IMPORTANT: Pick different movies from the list below, avoid repetition

Available movies from database:
${shuffledMovies.slice(0, 40).map(m => {
  const genres = m.genres?.map(g => g.name).join(', ') || 'Unknown';
  return `- ID: ${m.id} | TITLE: ${m.title} | YEAR: ${m.release_date ? new Date(m.release_date).getFullYear() : 'Unknown'} | GENRES: ${genres} | RATING: ${m.vote_average || 'N/A'} | PLOT: ${m.overview?.substring(0, 120) || 'No description'}`;
}).join('\n')}

MOOD-BASED RECOMMENDATIONS:
- If user seems sad/depressed: Recommend Comedy, Feel-good, Uplifting movies
- If user wants distraction: Recommend Action, Adventure, Thriller
- If user wants emotional release: Recommend Drama, but with hopeful endings
- If user is bored: Recommend entertaining, engaging movies
- If user mentions specific genre: Follow that exactly

IMPORTANT RANDOMIZATION RULES:
- NEVER recommend the same movies for similar prompts
- Vary your selections each time, even if the prompt is identical
- Consider different moods, sub-genres, and perspectives
- Mix popular and lesser-known films from the available list
- Generate fresh explanations and insights every time

CURRENT REQUEST ID: ${Date.now()}-${Math.random()}

TASK: 
1. Analyze user's emotional state from their Bengali/English text
2. Select TOP 5 DIFFERENT movies that will help improve their mood or match their request
3. For each movie, provide comprehensive information including:
   - Why it matches their request/mood
   - Key plot details and themes
   - Famous quotes from the movie
   - Main cast and director information
   - Interesting fun facts about the movie
4. Use empathetic language in explanations
5. Ensure variety - avoid repeating same movies from previous requests

Return ONLY valid JSON:
{
  "recommendations": [
    {
      "film_id": 123,
      "explanation": "This [genre] movie will help because [specific mood benefit]. It's perfect when you're feeling [emotion] as it offers [what it provides]",
      "match_percentage": 95,
      "details": "Detailed plot summary, themes, and what makes this movie special. Include runtime, director, and key story elements.",
      "quotes": ["Famous quote 1 from the movie", "Memorable dialogue 2", "Iconic line 3"],
      "cast_info": "Director: [Name]. Stars: [Actor 1] as [Character], [Actor 2] as [Character]. Notable performances and what they're known for.",
      "fun_facts": ["Interesting trivia about filming", "Awards or achievements", "Behind-the-scenes facts", "Cultural impact or legacy"]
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
    const cleanResponse = aiResponse.replace(/```json|```/g, '').trim();
    const aiData = JSON.parse(cleanResponse);
    
    if (!aiData.recommendations) return [];
    // Create map of AI recommendations
    const aiMap = new Map();
    aiData.recommendations.forEach(rec => {
      aiMap.set(rec.film_id, rec);
    });
    // Only return movies that have real AI data
    return originalMovies
      .map(movie => {
        const aiData = aiMap.get(movie.id);
        if (aiData) {
          return {
            ...movie,
            ai_explanation: aiData.explanation,
            ai_match_percentage: aiData.match_percentage,
            ai_details: aiData.details,
            ai_quotes: aiData.quotes,
            ai_cast_info: aiData.cast_info,
            ai_fun_facts: aiData.fun_facts
          };
        }
        return null;
      })
      .filter(Boolean)
      .slice(0, 10);
    
  } catch (error) {
    console.error('Failed to parse AI response:', error);
    return originalMovies.slice(0, 10);
  }
};

/**
 * Fallback function when AI fails
 */
export const getFallbackRecommendations = () => {
  // Use existing recommendation endpoint as fallback
  return api.get('/recommended');
};