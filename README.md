# RedPill - Movie Social Media Platform
Live link: https://redpill-sandy.vercel.app/

### Project Title
**RedPill** - A Comprehensive Movie Social Media Platform

### Project Objective
To create a vibrant social media ecosystem that seamlessly combines movie discovery, social networking, and community building for cinema enthusiasts. RedPill aims to become the definitive destination where users can discover films, share experiences, connect with like-minded viewers, and build meaningful communities around their shared passion for cinema.

### Target Audience
- **Primary Audience**: Movie enthusiasts aged 12+ who actively seek new films and enjoy sharing their viewing experiences  
- **Secondary Audience**: Casual moviegoers looking for personalized recommendations and social validation for their movie choices  
- **Tertiary Audience**: Film critics, industry professionals, and content creators seeking a platform to engage with movie communities  

---

### ⏱️ Wakatime
**Md. Iftekhar Zawad - ID : 20220204067**  
[![wakatime](https://wakatime.com/badge/user/8f595e87-f829-4400-9849-5e99a4f44ee2/project/5fc7941d-a8af-4829-ac61-bf557b6c8470.svg)](https://wakatime.com/badge/user/8f595e87-f829-4400-9849-5e99a4f44ee2/project/5fc7941d-a8af-4829-ac61-bf557b6c8470)  

**Sakibul Hassan Shovon - ID : 20220204060**  
[![wakatime](https://wakatime.com/badge/user/85250f49-8411-4f72-ad26-74aa6d9032ec/project/0e9e2ce5-2f70-4dcd-9339-606483b68da6.svg)](https://wakatime.com/badge/user/85250f49-8411-4f72-ad26-74aa6d9032ec/project/0e9e2ce5-2f70-4dcd-9339-606483b68da6)

**Ariful Islam - ID : 2022204071**  
[![wakatime](https://wakatime.com/badge/user/2e721e4a-25f1-4286-bed2-4149902f9311/project/f334bbba-8c21-4574-9a14-935b47a7d93d.svg)](https://wakatime.com/badge/user/2e721e4a-25f1-4286-bed2-4149902f9311/project/f334bbba-8c21-4574-9a14-935b47a7d93d)  

**Mahfuza Sultana Borsha - ID : 2022204084**  
[![wakatime](https://wakatime.com/badge/user/781388cc-7458-46d0-9445-9e1c0747abe8/project/3c2be1fb-2de5-4c46-9fa2-eba28a2f13bf.svg)](https://wakatime.com/badge/user/781388cc-7458-46d0-9445-9e1c0747abe8/project/3c2be1fb-2de5-4c46-9fa2-eba28a2f13bf)  

---

### Details of Core Features

#### 🎬 Movie Discovery & Intelligence
- **Advanced Search & Filtering**: Multi-criteria filtering by genre, year, director, actor, rating, language, and country  
- **Real-time Trending**: Regional popularity tracking and editor's curated collections  
- **Release Calendar**: Comprehensive upcoming movie releases with notification system and cinema showtimes integration  

#### 🤖 AI-Powered Recommendation Engine (Primary AI Feature)
- **Intelligent Recommendations**: User preference analysis based on website usage patterns and movie interactions  
- **"Movies like this" Suggestions**: AI-driven recommendations based on genre, cast, and director similarities  
- **Contextual Recommendations**: Mood-based and contextual suggestions considering weather, time of day, and season  
- **Personalized Discovery**: Algorithms that adapt and evolve based on individual user interactions and ratings  

#### 📝 Enhanced Review & Rating System
- **Multi-Dimensional Ratings**: Comprehensive ratings for plot, acting, cinematography, and soundtrack  
- **Diverse Review Formats**: Quick ratings, detailed written reviews, video reviews, and photo reviews  
- **AI-Powered Review Analysis**: Sentiment analysis and automated review categorization  
- **Community Review Features**: Voting system, professional vs. user review distinction, and trending selections  

#### 👥 Social Networking & Community
- **Smart Social Matching**: AI-powered movie taste compatibility algorithm for friend suggestions  
- **Community Groups**: Genre-specific communities, franchise-focused groups, and location-based cinema groups  
- **Interactive Features**: Movie meetup organization, group movie night planning, and virtual watch parties  
- **Group Chat Features**: Real-time group discussions within communities and friend circles  
- **Movie-Based Chat Rooms**: Dedicated chat spaces for specific movies, genres, and trending topics  
- **Live Chat**: Real-time functionality during movie premieres and events  

#### 🏆 Gamification & Engagement
- **Achievement System**: Milestone badges for reviews, genre expertise, and community engagement  
- **Points & Rewards Program**: Leaderboards, competitions, and unlockable premium features  
- **Interactive Challenges**: Movie trivia contests, "guess the movie" games, and viewing challenges  

#### 🎯 Advanced Personalization Features
- **Watchlist Management**: Smart organization with priority levels, status tracking, and completion time estimates  
- **Personal Movie Journal**: Detailed viewing history with notes, diary entries, and progress tracking  
- **Custom Lists**: User-generated top 10 lists, themed collections, and collaborative group lists  

---

### 🛠 Technology Stack

#### Frontend
- **Framework**: React  
- **Styling**: Tailwind CSS  
- **State Management**: Redux Toolkit  
- **Features**: Progressive Web App (PWA) capabilities, responsive design  
- **Build Tools**: Vite for fast development and optimized builds  

#### Backend
- **Framework**: Laravel (PHP)  
- **Architecture**: RESTful API with JWT authentication  
- **Rendering Method**: Client-Side Rendering (CSR)  

#### Activity-Based Intelligence
- **Smart Activity Tracking**: User behavior analysis including viewing patterns, rating frequency, and interaction preferences  
- **Contextual Suggestions**: Recommendations based on user activities like time spent on specific genres, rewatching patterns, and social interactions  
- **Community Activity Integration**: Suggestions influenced by friend activities, group discussions, and trending content within user's network  

#### External Integrations
- **Movie Data**: TMDB API, IMDB API  
- **Social Authentication**: OAuth integration (Google, Facebook, Apple)  

---

### 📊 Database Architecture

#### Primary Tables
- **Users Table**: Stores user info with UUIDs and unique constraints on email/username  
- **Movies Table**: Stores movie details with TMDB/IMDB IDs and indexing on release dates and genres  
- **Reviews Table**: Contains reviews with multi-dimensional ratings and AI-powered analysis  

#### Relationship Tables
- **User_Movies**: Manages watchlist and personal notes  
- **User_Friendships**: Handles friend requests, compatibility score, and statuses  
- **Groups & Communities**: Enables group creation, member roles, and group posts  

#### Activity & Analytics Tables
- **User_Activities**: Optimized for real-time activity feeds and behavior analysis  
- **User_Achievements**: Tracks achievements, progress, and milestones  

---

### 🎨 UI Design
**Figma Design Link**: [RedPill UI/UX Design](https://coal-prior-36046077.figma.site/)  

---

### 🏗 Project Architecture Design Principles

#### System Architecture
- **Modular Design**: Component-based with clear separation of concerns  
- **Scalability First**: Horizontal scaling with load balancing  
- **Database Optimization**: Efficient indexing and normalization  
- **API-Driven**: RESTful with consistent formats  
- **Security by Design**: Input validation, authentication, encryption  

#### UI/UX Principles
- **User-Centric Design**: Intuitive workflows  
- **Responsive**: Mobile-first layouts  
- **Accessibility Standards**: Proper color contrast, readability  
- **Performance Optimization**: Lazy loading, optimized images  
- **Consistent Design System**: Unified colors, typography, components  

---

### 🚀 Development Phases
1. **Phase 1**: Core infrastructure, user authentication, basic movie discovery  
2. **Phase 2**: Recommendation engine, reviews, social features  
3. **Phase 3**: Community, gamification, advanced personalization  
4. **Phase 4**: Analytics dashboard, admin tools, optimization  

---

### 👨‍💻 Contributors

| Name | Student ID |
|------|------------|
| Sakibul Hassan Shovon | 2022204060 |
| Md Iftekhar Zawad | 2022204067 |
| Ariful Islam | 2022204071 |
| Mahfuza Sultana Borsha | 2022204084 |

---

### 📜 License
This project is proprietary and confidential. All rights reserved.  

---

**RedPill** - Connecting movie lovers through intelligent discovery and meaningful community engagement.
