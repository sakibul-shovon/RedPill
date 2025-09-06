import React from 'react';
import '../App.css';

const Dashboard = () => {
  return (
    <div className="dashboard-container">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Welcome back, Alexa</h1>
          <p>Here's what's happening in your movie world</p>
        </div>
        <div className="header-right">
          <button className="log-movie-btn">+ Log Movie</button> {/* Add the button */}
        </div>
      </div>

      {/* Stats Row */}
      <div className="stats-row">
        <div className="stat-card movies-watched">
          <div className="emoji">🎬</div>
          <h3>127</h3>
          <p>Movies Watched</p>
        </div>
        <div className="stat-card reviews-written">
          <div className="emoji">📝</div>
          <h3>34</h3>
          <p>Reviews Written</p>
        </div>
        <div className="stat-card friends">
          <div className="emoji">👥</div>
          <h3>28</h3>
          <p>Friends</p>
        </div>
        <div className="stat-card watchlist">
          <div className="emoji">🕒</div>
          <h3>15</h3>
          <p>Watchlist</p>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="dashboard-row">
        {/* Recently Liked Movies Section */}
        <div className="recent-movies">
          <div className="recent-movies-header">
            <h2>♡ Recently Liked Movies</h2>
            <a href="/movies" className="view-all">View All</a>
          </div>
          <div className="movie-cards">
            <div className="movie-card">
              <div className="movie-rating">
                <span className="star">⭐</span>
                <span className="rating">5</span>
              </div>
              <img src="https://via.placeholder.com/150" />
              <div className="card-body">
                <h3>Her</h3>
                <p>2013 <span className="bullet-point">• 2 days ago</span></p>
              </div>
            </div>
            <div className="movie-card">
              <div className="movie-rating">
                <span className="star">⭐</span>
                <span className="rating">4.5</span>
              </div>
              <img src="https://via.placeholder.com/150" />
              <div className="card-body">
                <h3>Blade Runner 2049</h3>
                <p>2017 <span className="bullet-point">• 1 week ago</span></p>
              </div>
            </div>
            <div className="movie-card">
              <div className="movie-rating">
                <span className="star">⭐</span>
                <span className="rating">4</span>
              </div>
              <img src="https://via.placeholder.com/150" />
              <div className="card-body">
                <h3>The Grand Budapest Hotel</h3>
                <p>2014 <span className="bullet-point">• 2 weeks ago</span></p>
              </div>
            </div>
            <div className="movie-card">
              <div className="movie-rating">
                <span className="star">⭐</span>
                <span className="rating">4.5</span>
              </div>
              <img src="https://via.placeholder.com/150"  />
              <div className="card-body">
                <h3>Parasite</h3>
                <p>2019 <span className="bullet-point">• 3 weeks ago</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* Friends Activity */}
        <div className="friends-activity">
          <h2>👥 Friends Activity</h2>
          <div className="activity-item">
            <div className="friend-info">
              <div className="profile-pic">A</div>
              <p><strong>Alister Chen</strong> watched "Dune: Part Two" <span>4.5</span></p>
              <p className="activity-time">2 hours ago</p>
            </div>
          </div>
          <div className="activity-item">
            <div className="friend-info">
              <div className="profile-pic">OS</div>
              <p><strong>Oliver Smith</strong> liked "Parasite" <span>4.5</span></p>
              <p className="activity-time">3 hours ago</p>
            </div>
          </div>
          <div className="activity-item">
            <div className="friend-info">
              <div className="profile-pic">SK</div>
              <p><strong>Sarah Kim</strong> reviewed "Oppenheimer" <span>5</span></p>
              <p className="activity-time">4 hours ago</p>
            </div>
          </div>
          <div className="activity-item">
            <div className="friend-info">
              <div className="profile-pic">MR</div>
              <p><strong>Mike Rodriguez</strong> added "Poor Things" to watchlist</p>
              <p className="activity-time">6 hours ago</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Reviews Section */}
      <div className="dashboard">
        <div className="left-section">
          <h2>📖 Your Recent Reviews</h2>

          {/* Review Item 1 */}
          <div className="review-item">
            <div className="card">
              <div className="card-body">
                <h3 className="card-title">Her (2013)</h3>
                <p className="card-text">
                  A masterpiece of modern cinema that explores love, loneliness, and human connection...
                </p>
                <div className="rating">
                  {[...Array(5)].map((_, index) => (
                    <span key={index} className="star">⭐</span>
                  ))}
                </div>
                <div className="emoji-section">
                  <span className="thumbs-up">👍 12</span>
                  <span className="comment">💬 4</span>
                </div>
              </div>
            </div>
          </div>

          {/* Review Item 2 */}
          <div className="review-item">
            <div className="card">
              <div className="card-body">
                <h3 className="card-title">Blade Runner 2049 (2017)</h3>
                <p className="card-text">
                  Villeneuve crafts a worthy sequel that honors the original while standing as its own cinematic...
                </p>
                <div className="rating">
                  {[...Array(5)].map((_, index) => (
                    <span key={index} className="star">⭐</span>
                  ))}
                </div>
                <div className="emoji-section">
                  <span className="thumbs-up">👍 8</span>
                  <span className="comment">💬 2</span>
                </div>
              </div>
            </div>
          </div>

          {/* Review Item 3 */}
          <div className="review-item">
            <div className="card">
              <div className="card-body">
                <h3 className="card-title">The Grand Budapest Hotel (2014)</h3>
                <p className="card-text">
                  Anderson's distinctive visual style is on full display in this delightful caper. The production design is immaculate and the performances charming...
                </p>
                <div className="rating">
                  {[...Array(4)].map((_, index) => (
                    <span key={index} className="star">⭐</span>
                  ))}
                </div>
                <div className="emoji-section">
                  <span className="thumbs-up">👍 15</span>
                  <span className="comment">💬 6</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="right-section">
          <h2>⚡ Your Activity</h2>
          <ul className="activity-list">
            <li>
              <span className="activity-bullet">📺</span>
              You watched <strong>Her</strong>
              <div className="activity-time">2 days ago</div>
            </li>
            <li>
              <span className="activity-bullet">🎬</span>
              You reviewed <strong>Blade Runner 2049</strong>
              <div className="activity-time">1 week ago</div>
            </li>
            <li>
              <span className="activity-bullet">❤️</span>
              You liked <strong>The Grand Budapest Hotel</strong>
              <div className="activity-time">2 weeks ago</div>
            </li>
            <li>
              <span className="activity-bullet">👥</span>
              You added friend <strong>Emma Watson</strong>
              <div className="activity-time">3 weeks ago</div>
            </li>
          </ul>
          <h2>Quick Actions</h2>
          <ul className="quick-actions">
            <li><button className="action-btn primary">Browse Movies</button></li>
            <li><button className="action-btn secondary">Write Review</button></li>
            <li><button className="action-btn outline-primary">Find Friends</button></li>
            <li><button className="action-btn outline-secondary">View Watchlist</button></li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
