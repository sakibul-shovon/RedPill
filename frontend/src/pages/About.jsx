import React from 'react';
import { motion } from 'framer-motion';
import { FaFilm, FaBrain, FaUsers, FaStar } from 'react-icons/fa';

export default function About() {
  const features = [
    {
      icon: FaFilm,
      title: "Movie Discovery",
      description: "Explore thousands of movies with detailed information, ratings, and reviews from our community."
    },
    {
      icon: FaBrain,
      title: "AI-Powered Recommendations",
      description: "Get personalized movie recommendations using advanced AI that understands your preferences."
    },
    {
      icon: FaUsers,
      title: "Community Forum",
      description: "Join discussions, share opinions, and connect with fellow movie enthusiasts worldwide."
    },
    {
      icon: FaStar,
      title: "Profile Analysis",
      description: "Analyze movie personalities and discover compatibility with other users based on preferences."
    }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-black dark:text-gray-200 pt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            About{' '}
            <span className="bg-gradient-to-r from-red-500 to-red-700 text-transparent bg-clip-text">
              RedPill
            </span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed">
            RedPill is a modern movie platform that combines the power of artificial intelligence 
            with community-driven content to create the ultimate movie discovery experience.
          </p>
        </motion.div>

        {/* Mission Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-16"
        >
          <div className="bg-gradient-to-r from-red-500/10 to-red-700/10 rounded-2xl p-8 border border-red-500/20">
            <h2 className="text-3xl font-bold mb-6 text-center">Our Mission</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 text-center max-w-4xl mx-auto leading-relaxed">
              We believe that movies are more than entertainment – they're cultural experiences that bring people together. 
              Our mission is to help movie lovers discover their next favorite film through intelligent recommendations, 
              meaningful discussions, and personalized insights that understand your unique taste in cinema.
            </p>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-center mb-12">What Makes Us Special</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                className="bg-white/5 dark:bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-gray-200 dark:border-white/10 hover:border-red-500/50 transition-all duration-300"
              >
                <feature.icon className="text-red-500 text-3xl mb-4" />
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Technology Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-center mb-8">Powered by Advanced Technology</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-semibold mb-4">AI-Driven Insights</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
                RedPill uses cutting-edge artificial intelligence to analyze your movie preferences, 
                viewing patterns, and reviews. Our AI understands not just what you watch, but why you love it, 
                enabling us to provide remarkably accurate recommendations and personality insights.
              </p>
              <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                  Personalized movie recommendations
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                  Movie personality analysis
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                  Compatibility matching with other users
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                  Intelligent quiz generation
                </li>
              </ul>
            </div>
            <div className="bg-gradient-to-br from-red-500/20 to-red-700/20 rounded-2xl p-8 border border-red-500/30">
              <h4 className="text-xl font-semibold mb-4">Technical Stack</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <h5 className="font-medium text-red-400 mb-2">Frontend</h5>
                  <ul className="space-y-1 text-gray-400">
                    <li>React.js</li>
                    <li>Tailwind CSS</li>
                    <li>Framer Motion</li>
                    <li>Vite</li>
                  </ul>
                </div>
                <div>
                  <h5 className="font-medium text-red-400 mb-2">Backend</h5>
                  <ul className="space-y-1 text-gray-400">
                    <li>Laravel PHP</li>
                    <li>MySQL</li>
                    <li>OpenRouter AI</li>
                    <li>RESTful API</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Community Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="text-center"
        >
          <h2 className="text-3xl font-bold mb-6">Join Our Community</h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-8 leading-relaxed">
            Whether you're a casual movie watcher or a dedicated cinephile, RedPill welcomes everyone. 
            Join thousands of movie lovers who are already discovering their next favorite films and 
            connecting over shared cinematic experiences.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-3 bg-gradient-to-r from-red-500 to-red-700 text-white font-medium rounded-xl hover:from-red-600 hover:to-red-800 transition-all duration-300 transform hover:scale-105">
              Get Started Today
            </button>
            <button className="px-8 py-3 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white font-medium rounded-xl transition-all duration-300">
              Learn More
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}