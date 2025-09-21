import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaLinkedin, FaGithub, FaHeart } from 'react-icons/fa';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [gotQuote, setGotQuote] = useState(null);

  useEffect(() => {
    fetch('https://api.gameofthronesquotes.xyz/v1/random')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setGotQuote(data[0]);
        } else if (data.sentence) {
          setGotQuote(data);
        }
      })
      .catch(() => setGotQuote(null));
  }, []);

  // Function to scroll to top
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <footer className="bg-gray-100 dark:bg-black border-t border-gray-300 dark:border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Brand Section */}
          <div>
            <Link to="/" className="flex items-center mb-4">
              <span className="text-2xl font-bold bg-gradient-to-r from-red-500 to-red-700 text-transparent bg-clip-text">
                RedPill
              </span>
            </Link>
            <p className="text-gray-600 dark:text-gray-400 text-sm max-w-md">
              Discover, review, and discuss movies with fellow film enthusiasts. 
              Get AI-powered recommendations and analyze movie personalities in our community.
            </p>
            <div className="flex items-center mt-4 text-gray-600 dark:text-gray-400 text-sm">
              <span>Made with</span>
              <FaHeart className="text-red-500 mx-1" />
              <span>by movie lovers</span>
            </div>
            
            {/* Game of Thrones Quote */}
            {gotQuote && (
              <div className="mt-6 text-left">
                <div className="italic text-base text-gray-700 dark:text-gray-300">
                  <span>❝{gotQuote.sentence}❞</span>
                  {gotQuote.character && (
                    <span className="block mt-2 text-sm text-gray-500 dark:text-gray-500">— {gotQuote.character.name}</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Legal & Info */}
          <div>
            <h3 className="text-gray-900 dark:text-white font-semibold mb-4">Information</h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  to="/about" 
                  onClick={scrollToTop}
                  className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors text-sm"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link 
                  to="/contact" 
                  onClick={scrollToTop}
                  className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors text-sm"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link 
                  to="/terms" 
                  onClick={scrollToTop}
                  className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors text-sm"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link 
                  to="/privacy" 
                  onClick={scrollToTop}
                  className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors text-sm"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-300 dark:border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              © {currentYear} RedPill. All rights reserved.
            </p>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <span className="text-gray-600 dark:text-gray-400 text-sm">Follow us:</span>
              <a 
                href="https://github.com/RedPill-Team" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                <FaGithub className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}