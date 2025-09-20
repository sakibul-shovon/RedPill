const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;

export async function generateQuiz(movie) {
  const prompt = `
Generate a multiple choice quiz with exactly 10 questions about the movie "${movie.title}" (${movie.release_date?.slice(0,4)}). 
Use the following movie information to create specific questions:
Plot: ${movie.overview}
${movie.genres ? `Genres: ${movie.genres.map(g => g.name).join(', ')}` : ''}
${movie.credits?.cast ? `Cast: ${movie.credits.cast.slice(0,5).map(c => c.name).join(', ')}` : ''}
${movie.credits?.crew ? `Director: ${movie.credits.crew.find(c => c.job === 'Director')?.name}` : ''}

Requirements for the quiz:
1. Each question must have exactly 4 multiple choice options (A, B, C, D)
2. Include a mix of questions about plot, characters, behind-the-scenes facts, and themes
3. Questions should vary in difficulty
4. Return the response in the following JSON format:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Correct option here"
    }
  ]
}
5. Make sure the questions are engaging and relevant to the movie
6. Each question should have exactly one correct answer
7. Do not include any explanations or additional text, just the JSON response
`;

  try {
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
            content: "You are an expert movie quiz creator. Create challenging but fair multiple choice questions about movies."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7
      })
    });

    const data = await response.json();
    if (!data.choices?.[0]?.message?.content) {
      throw new Error("Invalid API response");
    }

    // Parse the JSON response from the AI
    const quizData = JSON.parse(data.choices[0].message.content);
    return quizData.questions;

  } catch (error) {
    console.error("Quiz generation error:", error);
    throw new Error("Failed to generate quiz questions");
  }
}

// Save quiz score to local storage
export function saveQuizScore(movieId, score, total) {
  try {
    const scores = JSON.parse(localStorage.getItem('quizScores') || '{}');
    scores[movieId] = {
      score,
      total,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem('quizScores', JSON.stringify(scores));
  } catch (error) {
    console.error('Error saving quiz score:', error);
  }
}

// Get quiz score for a movie
export function getQuizScore(movieId) {
  try {
    const scores = JSON.parse(localStorage.getItem('quizScores') || '{}');
    return scores[movieId] || null;
  } catch (error) {
    console.error('Error getting quiz score:', error);
    return null;
  }
}