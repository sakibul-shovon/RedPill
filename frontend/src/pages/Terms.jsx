import React from 'react';
import { motion } from 'framer-motion';

export default function Terms() {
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
            Terms of{' '}
            <span className="bg-gradient-to-r from-red-500 to-red-700 text-transparent bg-clip-text">
              Service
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
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">1. Acceptance of Terms</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                By accessing and using RedPill ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. 
                If you do not agree to abide by the above, please do not use this service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">2. Description of Service</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                RedPill is a movie discovery platform that provides:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-2 ml-4">
                <li>Movie information, ratings, and reviews</li>
                <li>AI-powered movie recommendations</li>
                <li>Community forums for movie discussions</li>
                <li>User profile analysis and compatibility features</li>
                <li>Watchlist and movie tracking capabilities</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">3. User Accounts</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                To access certain features of the Service, you must register for an account. You agree to:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-2 ml-4">
                <li>Provide accurate, current, and complete information during registration</li>
                <li>Maintain and promptly update your account information</li>
                <li>Maintain the security of your password and account</li>
                <li>Accept responsibility for all activities under your account</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">4. User Content and Conduct</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                You are responsible for all content you post, including reviews, forum posts, and comments. You agree not to:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-2 ml-4">
                <li>Post content that is illegal, harmful, threatening, abusive, defamatory, or offensive</li>
                <li>Impersonate any person or entity or misrepresent your affiliation</li>
                <li>Post spam, duplicate content, or irrelevant material</li>
                <li>Violate any applicable laws or regulations</li>
                <li>Interfere with or disrupt the Service or servers</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">5. AI-Powered Features</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                RedPill uses artificial intelligence to provide recommendations and analysis. You understand that:
              </p>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-2 ml-4">
                <li>AI recommendations are based on algorithms and may not always reflect personal preferences</li>
                <li>Profile analysis features are for entertainment and social purposes only</li>
                <li>AI-generated content may not be 100% accurate</li>
                <li>We continuously improve our AI systems based on user interactions</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">6. Intellectual Property</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The Service and its original content, features, and functionality are owned by RedPill and are protected by 
                international copyright, trademark, patent, trade secret, and other intellectual property laws. 
                Movie data is provided by third-party services and remains the property of their respective owners.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">7. Privacy</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                Your privacy is important to us. Please review our Privacy Policy, which also governs your use of the Service, 
                to understand our practices regarding your personal information.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">8. Termination</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                We may terminate or suspend your account and bar access to the Service immediately, without prior notice or liability, 
                under our sole discretion, for any reason whatsoever, including without limitation if you breach the Terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">9. Disclaimer</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                The information on this Service is provided on an "as is" basis. RedPill disclaims all warranties, 
                express or implied, including but not limited to implied warranties of merchantability and fitness for a particular purpose.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">10. Changes to Terms</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                We reserve the right to modify or replace these Terms at any time. If a revision is material, 
                we will provide at least 30 days' notice prior to any new terms taking effect.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">11. Contact Information</h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                If you have any questions about these Terms of Service, please contact us through our Contact page or 
                reach out to our development team on GitHub.
              </p>
            </section>
          </div>
        </motion.div>
      </div>
    </div>
  );
}