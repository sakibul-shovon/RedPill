import React, { useEffect, useState } from "react";
import { friendsApi } from "../api/friendsApi";
import { usersApi } from "../api/usersApi";
import { FaUserFriends, FaUserPlus, FaTimes, FaSearch } from "react-icons/fa";
import { Link } from "react-router-dom";

export default function Friends() {
  const [currentUser, setCurrentUser] = useState(null);
  const [friends, setFriends] = useState([]);
  const [pending, setPending] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const userId = Number(localStorage.getItem("userId"));

  const fetchData = async () => {
    setLoading(true);
    try {
      // Current user profile
      const userData = await usersApi.getProfile();
      setCurrentUser(userData);
      console.log("Current User:", userData);

      // Friends (already normalized by backend)
      const friendsData = await friendsApi.getFriends();
      setFriends(friendsData);
      console.log("Friends List:", friendsData);

      // Pending requests
      const pendingData = await friendsApi.getPendingRequests();
      setPending(pendingData);
      console.log("Pending Requests:", pendingData);

      // Outgoing requests
      const outgoingData = await friendsApi.getOutgoingRequests();
      setOutgoing(outgoingData);
      console.log("Outgoing Requests:", outgoingData);

    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Friend actions
  const handleAccept = async (id) => { await friendsApi.acceptRequest(id); fetchData(); };
  const handleDecline = async (id) => { await friendsApi.declineRequest(id); fetchData(); };
  const handleUnfriend = async (id) => { await friendsApi.removeFriend(id); fetchData(); };
  const handleCancel = async (id) => { await friendsApi.removeFriend(id); fetchData(); };

  // Search users
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const data = await usersApi.searchUsers(query);
      const friendIds = friends.map(f => f.friend.id);
      const pendingIds = pending.map(r => r.friend.id);
      const outgoingIds = outgoing.map(r => r.friend.id);

      const markedResults = data.map(u => ({
        ...u,
        isFriend: friendIds.includes(u.id),
        isPending: pendingIds.includes(u.id),
        isOutgoing: outgoingIds.includes(u.id),
        disabled: u.id === userId || friendIds.includes(u.id) || pendingIds.includes(u.id) || outgoingIds.includes(u.id)
      }));
      setResults(markedResults);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to search users");
    } finally {
      setSearching(false);
    }
  };

  const handleAddFriend = async (id) => {
    try {
      await friendsApi.sendRequest(id);
      alert("Friend request sent!");
      fetchData();

      // Reset search
      setQuery("");
      setResults([]);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send request");
    }
  };


  if (loading) return (
    <div className="min-h-screen bg-gray-100/60 dark:bg-white/5 backdrop-blur-md flex justify-center items-center pt-24">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100/60 dark:bg-white/5 backdrop-blur-md pt-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">

        <h1 className="text-3xl font-bold text-white mb-4 flex items-center">
          <FaUserFriends className="mr-2 text-red-500" /> Friends System
        </h1>

        {/* Search Users */}
        <CardSection title="Search Users" icon={<FaSearch className="mr-2 text-red-500" />}>
          <form onSubmit={handleSearch} className="flex gap-2 mb-4">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter name or username"
              className="flex-1 p-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button type="submit" className="bg-red-500 px-4 py-2 rounded text-white hover:bg-red-400 transition" disabled={searching}>
              {searching ? "Searching..." : "Search"}
            </button>
          </form>
          {results.length > 0 ? results.map(u => (
            <div key={u.id} className="flex justify-between items-center mb-2 p-3 bg-gray-700 rounded-lg">
              <Link to={`/profile/${u.id}`} className="text-white hover:underline">{u.name} (@{u.username})</Link>
              <button
                onClick={() => handleAddFriend(u.id)}
                className={`px-3 py-1 rounded text-white ${u.disabled ? "bg-gray-400 cursor-not-allowed" : "bg-green-500 hover:bg-green-400 transition"}`}
                disabled={u.disabled}
              >
                {u.isFriend ? "Friends" : u.isPending || u.isOutgoing ? "Pending" : "Add Friend"}
              </button>
            </div>
          )) : !searching && <p className="text-gray-400">No users found</p>}
        </CardSection>

        {/* Pending Requests */}
        <CardSection title="Pending Requests" icon={<FaUserPlus className="text-red-500 w-5 h-5 mr-2" />}>
          {pending.length === 0 ? <p className="text-gray-400">No pending requests</p> :
            pending.map(r => (
              <div key={r.id} className="flex justify-between items-center mb-2 p-3 bg-gray-800 rounded-lg">
                <Link to={`/profile/${r.friend.id}`} className="text-white hover:underline">
                  {r.friend.name} (@{r.friend.username})
                </Link>
                <div className="space-x-2">
                  <button onClick={() => handleAccept(r.id)} className="bg-green-600 px-3 py-1 rounded text-white hover:bg-green-500 transition">Accept</button>
                  <button onClick={() => handleDecline(r.id)} className="bg-red-600 px-3 py-1 rounded text-white hover:bg-red-500 transition">Decline</button>
                </div>
              </div>
            ))
          }
        </CardSection>

        {/* Outgoing Requests */}
        <CardSection title="Outgoing Requests" icon={<FaUserPlus className="text-yellow-500 w-5 h-5 mr-2" />}>
          {outgoing.length === 0 ? <p className="text-gray-400">No outgoing requests</p> :
            outgoing.map(r => (
              <div key={r.id} className="flex justify-between items-center mb-2 p-3 bg-gray-800 rounded-lg">
                <Link to={`/profile/${r.friend.id}`} className="text-white hover:underline">
                  {r.friend.name} (@{r.friend.username})
                </Link>
                <button onClick={() => handleCancel(r.id)} className="bg-gray-600 px-3 py-1 rounded text-white hover:bg-gray-500 transition flex items-center">
                  <FaTimes className="mr-1" /> Cancel
                </button>
              </div>
            ))
          }
        </CardSection>

        {/* Friends List */}
        <CardSection title="Friend List" icon={<FaUserFriends className="text-red-500 w-5 h-5 mr-2" />}>
          {/* Current user */}
          {currentUser && (
            <div className="flex justify-between items-center mb-2 p-3 bg-gray-700 rounded-lg">
              <span className="text-white font-semibold">{currentUser.user.username} (You)</span>
            </div>
          )}
          {friends.length === 0 ? <p className="text-gray-400">No friends yet</p> :
            friends.map(f => (
              <div key={f.id} className="flex justify-between items-center mb-2 p-3 bg-gray-800 rounded-lg">
                <Link to={`/profile/${f.friend.id}`} className="text-white hover:underline">
                  {f.friend.name} (@{f.friend.username})
                </Link>
                <button onClick={() => handleUnfriend(f.id)} className="bg-red-600 px-3 py-1 rounded text-white hover:bg-red-500 transition flex items-center">
                  <FaTimes className="mr-1" /> Unfriend
                </button>
              </div>
            ))
          }
        </CardSection>
      </div>
    </div>
  );
}

function CardSection({ title, icon, children }) {
  return (
    <div className="bg-gray-800/80 dark:bg-gray-800/50 rounded-xl shadow-xl p-6 backdrop-blur-sm">
      <h2 className="text-xl font-semibold text-white mb-4 flex items-center">{icon}{title}</h2>
      <div className="space-y-2">{children}</div>
    </div>
  );
}
