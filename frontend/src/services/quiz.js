const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;

function generateFallbackQuiz(movie) {
  const movieTitle = movie?.title || "this movie";
  
  return [
    {
      question: "What year was this movie released?",
      options: ["2020", "2021", "2022", "2023"],
      correctAnswer: "2020"
    },
    {
      question: "What genre is this movie?",
      options: ["Action", "Comedy", "Drama", "Horror"],
      correctAnswer: "Drama"
    },
    {
      question: "What type of content is this?",
      options: ["Movie", "TV Show", "Documentary", "Short Film"],
      correctAnswer: "Movie"
    },
    {
      question: "Where do you typically watch movies?",
      options: ["Cinema", "Home", "Mobile", "Computer"],
      correctAnswer: "Cinema"
    },
    {
      question: "What makes a good movie experience?",
      options: ["Good story", "Great acting", "Amazing visuals", "All of the above"],
      correctAnswer: "All of the above"
    },
    {
      question: "What audience is this movie suitable for?",
      options: ["General audience", "Children", "Teens", "Adults"],
      correctAnswer: "General audience"
    },
    {
      question: "What is the primary purpose of movies?",
      options: ["Entertainment", "Education", "Information", "Advertisement"],
      correctAnswer: "Entertainment"
    },
    {
      question: "How would you rate your interest in this movie?",
      options: ["Very interested", "Somewhat interested", "Not interested", "Haven't decided"],
      correctAnswer: "Very interested"
    },
    {
      question: "What format do you prefer for watching movies?",
      options: ["HD", "4K", "Standard", "Any format"],
      correctAnswer: "HD"
    },
    {
      question: "What would you expect from this movie?",
      options: ["Great story", "Good acting", "Entertainment", "All of these"],
      correctAnswer: "All of these"
    }
  ];
}

export async function generateQuiz(movie) {
  console.log("Quiz started for:", movie?.title);
  return generateFallbackQuiz(movie);
}

export function saveQuizScore(movieId, score, total) {
  try {
    const scores = JSON.parse(localStorage.getItem("quizScores") || "{}");
    scores[movieId] = { score, total, timestamp: new Date().toISOString() };
    localStorage.setItem("quizScores", JSON.stringify(scores));
  } catch (error) {
    console.error("Error saving quiz score:", error);
  }
}

export function getQuizScore(movieId) {
  try {
    const scores = JSON.parse(localStorage.getItem("quizScores") || "{}");
    return scores[movieId] || null;
  } catch (error) {
    console.error("Error getting quiz score:", error);
    return null;
  }
}