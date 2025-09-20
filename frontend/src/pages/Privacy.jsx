import React from 'react';
import { motion } from 'framer-motion';

export default function Privacy() {
  const lastUpdated = "September 20, 2025";

  return (
    <div className="min-h-screen bg-white dark:bg-black dark:text-gray-200 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Privacy{' '}
            <span className="bg-gradient-to-r from-red-500 to-red-700 text-transparent bg-clip-text">
              Policy
            </span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Last updated: {lastUpdated}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="prose prose-gray dark:prose-invert max-w-none"
        >
          <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">1. Information We Collect</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                We collect information you provide directly to us, such as when you create an account, use our services, or contact us:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-2 ml-4">
                <li><strong>Account Information:</strong> Username, email address, and password</li>
                <li><strong>Profile Information:</strong> Bio, preferences, and profile picture (optional)</li>
                <li><strong>Movie Data:</strong> Watchlists, watched movies, ratings, and reviews</li>
                <li><strong>Community Content:</strong> Forum posts, comments, and interactions</li>
                <li><strong>Usage Information:</strong> How you interact with our platform and features</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">2. How We Use Your Information</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                We use the information we collect to:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-2 ml-4">
                <li>Provide, maintain, and improve our services</li>
                <li>Generate personalized movie recommendations using AI</li>
                <li>Analyze your movie preferences for personality insights</li>
                <li>Enable community features like forums and user interactions</li>
                <li>Send you updates and notifications about our service</li>
                <li>Respond to your comments, questions, and customer service requests</li>
                <li>Monitor and analyze trends and usage patterns</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">3. AI-Powered Features and Data Processing</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                RedPill uses artificial intelligence to enhance your experience:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-2 ml-4">
                <li><strong>Movie Recommendations:</strong> We analyze your viewing history and preferences to suggest movies</li>
                <li><strong>Profile Analysis:</strong> Our AI examines your movie choices to determine personality traits and compatibility</li>
                <li><strong>Content Generation:</strong> AI helps generate quizzes and personalized content</li>
                <li><strong>Data Processing:</strong> We may process your data using third-party AI services (OpenRouter) while maintaining privacy</li>
              </ul>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mt-4">
                <strong>Note:</strong> AI analysis is performed for entertainment and personalization purposes only. 
                We do not use this information for any other purposes without your consent.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">4. Information Sharing and Disclosure</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                We do not sell, trade, or otherwise transfer your personal information to third parties, except in the following circumstances:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-2 ml-4">
                <li><strong>Public Content:</strong> Reviews, forum posts, and profile information you choose to make public</li>
                <li><strong>Service Providers:</strong> Third-party services that help us operate our platform (with privacy protections)</li>
                <li><strong>Legal Requirements:</strong> When required by law or to protect our rights and safety</li>
                <li><strong>Aggregated Data:</strong> Non-personally identifiable information for analytics and improvements</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">5. Data Security</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                We implement appropriate security measures to protect your personal information against unauthorized access, 
                alteration, disclosure, or destruction. This includes encryption of sensitive data, secure servers, 
                and regular security assessments. However, no method of transmission over the internet is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">6. Your Privacy Rights</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                You have the right to:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-2 ml-4">
                <li>Access and review your personal information</li>
                <li>Update or correct your account information</li>
                <li>Delete your account and associated data</li>
                <li>Opt out of certain communications</li>
                <li>Control privacy settings for your profile and content</li>
                <li>Request a copy of your data in a portable format</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">7. Cookies and Tracking</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                We use cookies and similar tracking technologies to collect and track information about your use of our service. 
                Cookies help us remember your preferences, improve functionality, and analyze usage patterns. 
                You can control cookie settings through your browser.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">8. Children's Privacy</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Our service is not intended for children under 13 years of age. We do not knowingly collect personal information 
                from children under 13. If we become aware that we have collected personal information from a child under 13, 
                we will take steps to remove that information.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">9. Third-Party Services</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                Our service may contain links to third-party websites or integrate with third-party services:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-2 ml-4">
                <li>Movie database providers for film information</li>
                <li>AI services for recommendations and analysis</li>
                <li>Authentication services for secure login</li>
              </ul>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mt-4">
                These third-party services have their own privacy policies, and we are not responsible for their practices.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">10. Changes to This Privacy Policy</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                We may update this Privacy Policy from time to time. We will notify you of any material changes by posting 
                the new Privacy Policy on this page and updating the "Last updated" date. 
                We encourage you to review this Privacy Policy periodically.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">11. Contact Us</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                If you have any questions about this Privacy Policy or our privacy practices, please contact us through our 
                Contact page or reach out to our development team. We are committed to addressing your privacy concerns promptly.
              </p>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
}