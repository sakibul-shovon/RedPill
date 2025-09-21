import React from 'react';
import { motion } from 'framer-motion';
import { 
  FaGithub, 
  FaLinkedin, 
  FaEnvelope, 
  FaPhone, 
  FaMapMarkerAlt,
  FaTwitter,
  FaFacebook,
  FaInstagram
} from 'react-icons/fa';
import teamPhoto from '../assets/grppic.jpg';

export default function Contact() {
  const teamMembers = [
    {
      name: "Sakibul Hassan Shovon",
      role: "Full Stack Developer & Project Lead",
      email: "sakibulhassan.shovon@redpill.com",
      github: "https://github.com/sakibul-shovon",
      linkedin: "https://linkedin.com/in/sakibul-hassan-shovon",
      twitter: "https://twitter.com/shovon_dev",
      bio: "Passionate full-stack developer specializing in React, Laravel, and AI integration. Leading the development of RedPill's innovative movie recommendation platform.",
      skills: ["React", "Laravel", "JavaScript", "PHP", "AI Integration", "UI/UX Design"]
    },
    {
      name: "Md. Iftekhar Zawad",
      role: "Backend Developer & Database Architect",
      email: "md.iftekharzawad@gmail.com",
      github: "https://github.com/plasma-gith",
      linkedin: "https://www.linkedin.com/in/md-iftekhar-zawad-53b233286",
      twitter: "https://x.com/iftekharzawad17",
      bio: "Expert backend developer focused on API development, database optimization, and system architecture. Ensuring RedPill's scalable and secure infrastructure.",
      skills: ["Laravel", "MySQL", "API Development", "System Architecture", "Database Design", "DevOps"]
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black dark:text-gray-200 pt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Contact{' '}
            <span className="bg-gradient-to-r from-red-500 to-red-700 text-transparent bg-clip-text">
              Us
            </span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Meet the passionate developers behind RedPill. We're here to help and would love to hear from you!
          </p>
        </motion.div>

        {/* Team Photo Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-12"
        >
          <div className="text-center mb-8">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4 text-gray-900 dark:text-white">
              Meet the{' '}
              <span className="bg-gradient-to-r from-red-500 to-red-700 text-transparent bg-clip-text">
                Developers
              </span>
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              The creative minds behind RedPill
            </p>
          </div>

          <div className="flex justify-center">
            <div className="relative group">
              <img
                src={teamPhoto}
                alt="RedPill Development Team - Shovon & Zawad"
                className="w-full max-w-2xl mx-auto rounded-2xl shadow-lg object-cover h-64 md:h-80 lg:h-96"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent rounded-2xl"></div>
            </div>
          </div>
        </motion.div>

        {/* Team Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900 dark:text-white">
            Our Team
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            {teamMembers && teamMembers.length > 0 ? teamMembers.map((member, index) => (
              <div
                key={index}
                className="bg-gray-50 dark:bg-gray-900 rounded-xl p-8 border border-gray-200 dark:border-gray-800 hover:shadow-xl transition-all duration-300"
              >
                <div className="text-center mb-6">
                  <div className="w-24 h-24 bg-gradient-to-r from-red-500 to-red-700 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold">
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {member.name}
                  </h3>
                  <p className="text-red-600 dark:text-red-400 font-semibold mb-4">
                    {member.role}
                  </p>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-6 text-center">
                  {member.bio}
                </p>

                {/* Skills */}
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                    Expertise:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {member.skills.map((skill, skillIndex) => (
                      <span
                        key={skillIndex}
                        className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Contact Links */}
                <div className="flex justify-center space-x-4">
                  <a
                    href={`mailto:${member.email}`}
                    className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                    title="Email"
                  >
                    <FaEnvelope className="w-5 h-5" />
                  </a>
                  <a
                    href={member.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    title="GitHub"
                  >
                    <FaGithub className="w-5 h-5" />
                  </a>
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                    title="LinkedIn"
                  >
                    <FaLinkedin className="w-5 h-5" />
                  </a>
                  <a
                    href={member.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-400 dark:text-blue-400 rounded-full hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                    title="Twitter"
                  >
                    <FaTwitter className="w-5 h-5" />
                  </a>
                  <a
                    href={member.name === "Sakibul Hassan Shovon"
                      ? "https://www.facebook.com/sakibulhassanshovon05/"
                      : member.name === "Md. Iftekhar Zawad"
                        ? "https://www.facebook.com/md.iftekhar.zawad"
                        : `https://facebook.com/${member.name.toLowerCase().replace(/\s+/g, '.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                    title="Facebook"
                  >
                    <FaFacebook className="w-5 h-5" />
                  </a>
                </div>
              </div>
            )) : (
              <div className="col-span-2 text-center text-gray-500">
                <p>Team information loading...</p>
              </div>
            )}
          </div>
        </div>

        {/* Contact Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid md:grid-cols-3 gap-8 mb-16"
        >
          <div className="text-center p-6 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
            <FaEnvelope className="w-8 h-8 text-red-600 dark:text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Email Us</h3>
            <p className="text-gray-600 dark:text-gray-400">shovon.cse50@gmail.com</p>
            <p className="text-gray-600 dark:text-gray-400">md.iftekharzawad@gmail.com</p>
          </div>

          <div className="text-center p-6 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
            <FaMapMarkerAlt className="w-8 h-8 text-red-600 dark:text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Location</h3>
            <p className="text-gray-600 dark:text-gray-400">Dhaka, Bangladesh</p>
            <p className="text-gray-600 dark:text-gray-400">Remote Team</p>
          </div>

          <div className="text-center p-6 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
            <FaPhone className="w-8 h-8 text-red-600 dark:text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Response Time</h3>
            <p className="text-gray-600 dark:text-gray-400">Within 24 hours</p>
            <p className="text-gray-600 dark:text-gray-400">Monday - Friday</p>
          </div>
        </motion.div>

        {/* Project Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-xl p-8 border border-red-200 dark:border-red-800/50"
        >
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
              About RedPill Project
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-6 max-w-3xl mx-auto">
              RedPill is an innovative movie discovery platform that combines the power of artificial intelligence 
              with social features to create a personalized cinema experience. Our mission is to help movie lovers 
              discover their next favorite film through intelligent recommendations and community insights.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8 mt-8">
              <div>
                <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">
                  🎬 What We Do
                </h3>
                <ul className="text-gray-600 dark:text-gray-400 space-y-2">
                  <li>• AI-powered movie recommendations</li>
                  <li>• Personality analysis through movie preferences</li>
                  <li>• Social movie discovery platform</li>
                  <li>• Interactive movie quizzes and reviews</li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">
                  🚀 Our Technology
                </h3>
                <ul className="text-gray-600 dark:text-gray-400 space-y-2">
                  <li>• React.js Frontend with Tailwind CSS</li>
                  <li>• Laravel PHP Backend</li>
                  <li>• OpenRouter AI Integration</li>
                  <li>• MySQL Database</li>
                </ul>
              </div>
            </div>

            <div className="mt-8 flex justify-center space-x-4">
              <a
                href="https://github.com/RedPill-Team/RedPill"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors flex items-center space-x-2"
              >
                <FaGithub className="w-5 h-5" />
                <span>View on GitHub</span>
              </a>
              <a
                href="/about"
                className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Learn More
              </a>
            </div>
          </div>
        </motion.div>

        {/* Social Links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="text-center mt-16"
        >
          <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
            Follow Our Journey
          </h3>
          <div className="flex justify-center space-x-6">
            <a
              href="https://twitter.com/redpill_platform"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 bg-blue-100 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400 rounded-full hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
            >
              <FaTwitter className="w-6 h-6" />
            </a>
            <a
              href="https://facebook.com/redpill.platform"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
            >
              <FaFacebook className="w-6 h-6" />
            </a>
            <a
              href="https://instagram.com/redpill_platform"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 bg-pink-100 dark:bg-pink-900/30 text-pink-500 dark:text-pink-400 rounded-full hover:bg-pink-200 dark:hover:bg-pink-900/50 transition-colors"
            >
              <FaInstagram className="w-6 h-6" />
            </a>
            <a
              href="https://github.com/redpill-movie-platform"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <FaGithub className="w-6 h-6" />
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}