import React, { useState } from "react";
import "./UserProfile.css";

function UserProfile() {
  const [activeTab, setActiveTab] = useState("overview");

  const user = {
    name: "Alexa Thompson",
    username: "alexathompson",
    bio: "Cinema enthusiast and aspiring filmmaker. Love discussing the art of storytelling through film..",
    avatar: "https://i.pravatar.cc/150?img=5",
    location: "Los Angeles, CA",
    joined: "March 2022",
    website: "alexathompson.film",
    stats: {
      watched: 247,
      reviews: 89,
      followers: 156,
      following: 98,
      lists: 12,
      favorites: 34,
    },
  };

  const favorites = [
    { id: 1, title: "Blade Runner 2049", year: "2017", rating: 8.0, poster: "https://via.placeholder.com/100x150" },
    { id: 2, title: "Interstellar", year: "2014", rating: 8.6, poster: "https://via.placeholder.com/100x150" },
    { id: 3, title: "The Grand Budapest Hotel", year: "2014", rating: 8.1, poster: "https://via.placeholder.com/100x150" },
    { id: 4, title: "Parasite", year: "2019", rating: 8.6, poster: "https://via.placeholder.com/100x150" },
  ];

  const reviews = [
    {
      id: 1,
      movie: "Dune: Part Two",
      poster: "https://invalid-url.com/invalid.jpg", // intentionally broken to demo error fallback
      rating: 5,
      timeAgo: "2 days ago",
      content:
        "Villeneuve has outdone himself. The visuals are breathtaking and the story is compelling...",
      likes: 12,
    },
    {
      id: 2,
      movie: "Oppenheimer",
      poster: "https://invalid-url.com/invalid.jpg",
      rating: 5,
      timeAgo: "1 week ago",
      content: "Nolan's masterpiece about the father of the atomic bomb. Incredible performances...",
      likes: 12,
    },
  ];

  const watchlist = [
    { id: 1, title: "Tenet", year: "2020", poster: "https://via.placeholder.com/100x150" },
    { id: 2, title: "Dunkirk", year: "2017", poster: "https://via.placeholder.com/100x150" },
  ];

  const lists = [
  {
    id: 1,
    title: "Top 10 Sci-Fi Films",
    itemCount: 10,
    updated: "2 days ago",
    thumbnails: [
      "https://invalid-url.com/image1.jpg",
      "https://invalid-url.com/image2.jpg",
      "https://invalid-url.com/image3.jpg",
    ],
  },
  {
    id: 2,
    title: "Best of 2024",
    itemCount: 12,
    updated: "2 days ago",
    thumbnails: [
      "https://invalid-url.com/image4.jpg",
      "https://invalid-url.com/image5.jpg",
      "https://invalid-url.com/image6.jpg",
    ],
  },
  {
    id: 3,
    title: "Hidden Gems",
    itemCount: 14,
    updated: "2 days ago",
    thumbnails: [
      "https://invalid-url.com/image7.jpg",
      "https://invalid-url.com/image8.jpg",
      "https://invalid-url.com/image9.jpg",
    ],
  },
];


  return (
    <div className="user-profile">
      {/* ===== User Info Section ===== */}
      <div className="user-card">
        <img src={user.avatar} alt="User Avatar" className="user-card-img" />
        <div className="user-info">
          <h2>{user.name}</h2>
          <p className="username">@{user.username}</p>
          <p className="bio">{user.bio}</p>

          <div
            className="extra-info"
            style={{
              marginTop: "10px",
              color: "#555",
              fontSize: "0.9rem",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                fill="currentColor"
                viewBox="0 0 16 16"
                style={{ display: "inline-block" }}
              >
                <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h.5A1.5 1.5 0 0 1 15 2.5v11A1.5 1.5 0 0 1 13.5 15h-11A1.5 1.5 0 0 1 1 13.5v-11A1.5 1.5 0 0 1 2.5 1H3v-.5a.5.5 0 0 1 .5-.5zm-1 3v9.5a.5.5 0 0 0 .5.5h10a.5.5 0 0 0 .5-.5V3H2.5zm2-2v1h6V1H4.5z" />
              </svg>
              Joined {user.joined}
            </span>
            <span>•</span>
            <span>{user.location}</span>
            <span>•</span>
            <a
              href={`https://${user.website}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#007bff", textDecoration: "none" }}
            >
              {user.website}
            </a>
          </div>
        </div>
           <div className="user-actions">
      <button className="follow-btn">Follow</button>
      <button className="message-btn">Message</button>
      <button className="more-btn">⋯</button>
    </div>
      </div>

      {/* ===== Stats Section ===== */}
      <div className="stats">
        <div>
          <p>{user.stats.watched}</p>
          <p>Watched</p>
        </div>
        <div>
          <p>{user.stats.reviews}</p>
          <p>Reviews</p>
        </div>
        <div>
          <p>{user.stats.followers}</p>
          <p>Followers</p>
        </div>
        <div>
          <p>{user.stats.following}</p>
          <p>Following</p>
        </div>
        <div>
          <p>{user.stats.lists}</p>
          <p>Lists</p>
        </div>
        <div>
          <p>{user.stats.favorites}</p>
          <p>Favorites</p>
        </div>
      </div>

      {/* ===== Tabs Section ===== */}
      <div className="tabs">
        {["overview", "reviews", "watchlist", "favorites", "lists"].map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* ===== Content Section ===== */}
      <div className="content">
      {activeTab === "overview" && (
  <div className="content" style={{ display: "flex", gap: "20px", width: "100%" }}>
    
    {/* Left side: Favorite Movies in a single row */}
    <div style={{ flex: 3 }}>
      <h3>Favorite Movies</h3>
      <div
        className="favorites-row"
        style={{
          display: "flex",
          gap: "15px",
          overflowX: "auto",
          paddingBottom: "10px",
        }}
      >
        {favorites.map((movie) => (
          <div
            key={movie.id}
            className="movie-item"
            style={{
              flex: "0 0 auto",
              width: "150px",
              background: "#fff",
              padding: "10px",
              borderRadius: "10px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              textAlign: "center",
            }}
          >
            <img
              src={movie.poster}
              alt={movie.title}
              style={{
                width: "100%",
                height: "200px",
                objectFit: "cover",
                borderRadius: "8px",
                marginBottom: "10px",
              }}
            />
            <p style={{ margin: "5px 0", fontWeight: "bold" }}>{movie.title}</p>
            <p style={{ margin: "2px 0", fontSize: "0.85rem", color: "#777" }}>{movie.year}</p>
            <p style={{ margin: "2px 0" }}>⭐ {movie.rating}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Right side: Recent Activity */}
    <div
      style={{
        flex: 1,
        background: "#fff",
        borderRadius: "15px",
        padding: "20px",
        boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
        height: "fit-content",
        alignSelf: "flex-start",
        minWidth: "250px",
      }}
    >
      <h3>Recent Activity</h3>
      <ul style={{ listStyle: "disc", paddingLeft: "20px", margin: 0, color: "#444", fontSize: "0.95rem" }}>
        <li style={{ marginBottom: "15px" }}>
          Reviewed <strong>Dune: Part Two</strong> ⭐ 5<br />
          <small style={{ color: "#888" }}>2 days ago</small>
        </li>
        <li style={{ marginBottom: "15px" }}>
          Added to watchlist <strong>Oppenheimer</strong><br />
          <small style={{ color: "#888" }}>1 week ago</small>
        </li>
        <li>
          Favorited <strong>The Batman</strong><br />
          <small style={{ color: "#888" }}>2 weeks ago</small>
        </li>
      </ul>
    </div>
  </div>
)}



        {activeTab === "reviews" && (
  <div>
    <h3>All Reviews ({user.stats.reviews})</h3>
    {reviews.map((review) => (
      <div
        key={review.id}
        className="review-item"
        style={{
          display: "flex",
          gap: "15px",
          marginBottom: "20px",
          alignItems: "flex-start",
        }}
      >
        {/* Poster */}
        <div
          style={{
            minWidth: "100px",
            minHeight: "150px",
            position: "relative",
            flexShrink: 0,
            borderRadius: "5px",
            overflow: "hidden",
            backgroundColor: "#eee",
            color: "#666",
            fontSize: "12px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <img
            src={review.poster || "https://via.placeholder.com/100x150?text=No+Image"}
            alt={review.movie}
            style={{ width: "100px", height: "150px", objectFit: "cover" }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.display = "none";
              const placeholder = document.createElement("div");
              placeholder.style.cssText =
                "width:100px; height:150px; display:flex; align-items:center; justify-content:center; background:#eee; color:#666; font-size:12px; border-radius:5px; position:absolute; top:0; left:0;";
              placeholder.textContent = "Error loading image";
              e.target.parentNode.appendChild(placeholder);
            }}
          />
        </div>

        {/* Review Content */}
        <div style={{ flexGrow: 1 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "8px",
            }}
          >
            <h4 style={{ margin: 0 }}>{review.movie}</h4>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div>
                {Array.from({ length: 5 }, (_, i) => (
                  <span
                    key={i}
                    style={{ color: i < review.rating ? "#FFD700" : "#ccc", fontSize: "16px" }}
                  >
                    ★
                  </span>
                ))}
              </div>
              <small style={{ color: "#888" }}>{review.timeAgo || review.date}</small>
            </div>
          </div>

          <p style={{ margin: "0 0 10px 0", color: "#444" }}>{review.content}</p>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span
              style={{ color: "red", fontSize: "18px", userSelect: "none", cursor: "pointer" }}
              role="img"
              aria-label="heart"
            >
              ❤️
            </span>
            <span>{review.likes || 12}</span>
            <button
              style={{
                background: "none",
                border: "none",
                color: "#007bff",
                cursor: "pointer",
                padding: 0,
                fontSize: "14px",
              }}
            >
              Reply
            </button>
          </div>
        </div>
      </div>
    ))}
  </div>
)}


        {activeTab === "watchlist" && (
  <div>
    <h3>Watchlist</h3>
    <div
      className="favorites-grid"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
        gap: "20px",
      }}
    >
      {favorites.map((movie) => (
        <div key={movie.id} className="movie-item" style={{ position: "relative" }}>
          <div
            style={{
              position: "relative",
              width: "100%",
              aspectRatio: "2/3",
              borderRadius: "10px",
              overflow: "hidden",
              backgroundColor: "#eee",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#666",
              fontSize: "12px",
            }}
          >
            <img
              src={movie.poster}
              alt={movie.title}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = "none";
                const placeholder = document.createElement("div");
                placeholder.style.cssText =
                  "width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:#eee; color:#666; font-size:12px; position:absolute; top:0; left:0;";
                placeholder.textContent = "Error loading image";
                e.target.parentNode.appendChild(placeholder);
              }}
            />

            {/* User rating (stars) in bottom-left */}
            <div
              style={{
                position: "absolute",
                bottom: "8px",
                left: "8px",
                background: "rgba(0, 0, 0, 0.7)",
                color: "#FFD700",
                padding: "2px 6px",
                borderRadius: "4px",
                fontSize: "12px",
                display: "flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <span>★</span>
              <span style={{ color: "#fff" }}>{movie.rating}</span>
            </div>
          </div>

          {/* Title, Year, IMDb Rating */}
          <p style={{ margin: "8px 0 0", fontWeight: "bold" }}>{movie.title}</p>
          <p style={{ margin: "2px 0", color: "#777" }}>{movie.year}</p>
          <p style={{ margin: "2px 0", color: "#555" }}>
            ⭐ {movie.rating}
          </p>
        </div>
      ))}
    </div>
  </div>
)}


        {activeTab === "favorites" && (
  <div>
    <h3>Favorite Movies</h3>
    <div
      className="favorites-grid"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
        gap: "20px",
      }}
    >
      {favorites.map((movie) => (
        <div key={movie.id} className="movie-item" style={{ position: "relative" }}>
          <div
            style={{
              position: "relative",
              width: "100%",
              aspectRatio: "2/3",
              borderRadius: "10px",
              overflow: "hidden",
              backgroundColor: "#eee",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#666",
              fontSize: "12px",
            }}
          >
            <img
              src={movie.poster}
              alt={movie.title}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = "none";
                const placeholder = document.createElement("div");
                placeholder.style.cssText =
                  "width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:#eee; color:#666; font-size:12px; position:absolute; top:0; left:0;";
                placeholder.textContent = "Error loading image";
                e.target.parentNode.appendChild(placeholder);
              }}
            />

            {/* User rating (stars) in bottom-left */}
            <div
              style={{
                position: "absolute",
                bottom: "8px",
                left: "8px",
                background: "rgba(0, 0, 0, 0.7)",
                color: "#FFD700",
                padding: "2px 6px",
                borderRadius: "4px",
                fontSize: "12px",
                display: "flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <span>★</span>
              <span style={{ color: "#fff" }}>{movie.rating}</span>
            </div>
          </div>

          {/* Title, Year, IMDb Rating */}
          <p style={{ margin: "8px 0 0", fontWeight: "bold" }}>{movie.title}</p>
          <p style={{ margin: "2px 0", color: "#777" }}>{movie.year}</p>
          <p style={{ margin: "2px 0", color: "#555" }}>
            ⭐ {movie.rating}
          </p>
        </div>
      ))}
    </div>
  </div>
)}


        {activeTab === "lists" && (
  <div>
    <h3>Movie Lists</h3>
    <div className="movie-lists">
      {lists.map((list) => (
        <div key={list.id} className="movie-list-card">
          <div className="movie-list-header">
            <h4>{list.title}</h4>
            <p>{list.itemCount} movies • Updated {list.updated}</p>
          </div>
          <div className="movie-list-thumbnails">
            {list.thumbnails.map((thumb, index) => (
              <div key={index} className="thumbnail-wrapper">
                <img
                  src={thumb}
                  alt={`Thumbnail ${index + 1}`}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.style.display = "none";
                    const placeholder = document.createElement("div");
                    placeholder.className = "thumbnail-fallback";
                    placeholder.textContent = "Error loading image";
                    e.target.parentNode.appendChild(placeholder);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
)}

        
      </div>
    </div>
  );
}

export default UserProfile;
