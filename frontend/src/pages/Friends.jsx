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
      const userData = await usersApi.getProfile();
      setCurrentUser(userData);

      const friendsData = await friendsApi.getFriends();
      setFriends(friendsData);

      const pendingData = await friendsApi.getPendingRequests();
      setPending(pendingData);

      const outgoingData = await friendsApi.getOutgoingRequests();
      setOutgoing(outgoingData);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAccept = async (id) => { await friendsApi.acceptRequest(id); fetchData(); };
  const handleDecline = async (id) => { await friendsApi.declineRequest(id); fetchData(); };
  const handleUnfriend = async (id) => { await friendsApi.removeFriend(id); fetchData(); };
  const handleCancel = async (id) => { await friendsApi.removeFriend(id); fetchData(); };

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
      setQuery("");
      setResults([]);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send request");
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 dark:bg-black flex justify-center items-center pt-24">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black pt-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 flex items-center">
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
              className="flex-1 p-2 rounded border border-gray-300 dark:border-white/10 bg-white dark:bg-white/5 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded text-white bg-red-500 hover:bg-red-400 transition disabled:opacity-50"
              disabled={searching}
            >
              {searching ? "Searching..." : "Search"}
            </button>
          </form>
          {results.length > 0 ? results.map(u => (
            <div key={u.id} className="flex justify-between items-center mb-2 p-3 rounded-lg bg-gray-200 dark:bg-white/5 border border-transparent dark:border-white/10">
              <Link to={`/profile/${u.id}`} className="text-gray-900 dark:text-white hover:underline">{u.name} (@{u.username})</Link>
              <button
                onClick={() => handleAddFriend(u.id)}
                className={`px-3 py-1 rounded text-white ${u.disabled ? "bg-gray-400 cursor-not-allowed" : "bg-green-500 hover:bg-green-400 transition"}`}
                disabled={u.disabled}
              >
                {u.isFriend ? "Friends" : u.isPending || u.isOutgoing ? "Pending" : "Add Friend"}
              </button>
            </div>
          )) : !searching && <p className="text-gray-500 dark:text-gray-400">No users found</p>}
        </CardSection>

        {/* Pending Requests */}
        <CardSection title="Pending Requests" icon={<FaUserPlus className="text-red-500 w-5 h-5 mr-2" />}>
          {pending.length === 0 ? <p className="text-gray-500 dark:text-gray-400">No pending requests</p> :
            pending.map(r => (
              <div key={r.id} className="flex justify-between items-center mb-2 p-3 rounded-lg bg-gray-200 dark:bg-white/5 border border-transparent dark:border-white/10">
                <Link to={`/profile/${r.friend.id}`} className="text-gray-900 dark:text-white hover:underline">
                  {r.friend.name} (@{r.friend.username})
                </Link>
                <div className="space-x-2">
                  <button onClick={() => handleAccept(r.id)} className="bg-green-600 hover:bg-green-500 text-white px-3 py-1 rounded">Accept</button>
                  <button onClick={() => handleDecline(r.id)} className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded">Decline</button>
                </div>
              </div>
            ))
          }
        </CardSection>

        {/* Outgoing Requests */}
        <CardSection title="Outgoing Requests" icon={<FaUserPlus className="text-yellow-500 w-5 h-5 mr-2" />}>
          {outgoing.length === 0 ? <p className="text-gray-500 dark:text-gray-400">No outgoing requests</p> :
            outgoing.map(r => (
              <div key={r.id} className="flex justify-between items-center mb-2 p-3 rounded-lg bg-gray-200 dark:bg-white/5 border border-transparent dark:border-white/10">
                <Link to={`/profile/${r.friend.id}`} className="text-gray-900 dark:text-white hover:underline">
                  {r.friend.name} (@{r.friend.username})
                </Link>
                <button onClick={() => handleCancel(r.id)} className="bg-gray-600 hover:bg-gray-500 text-white px-3 py-1 rounded flex items-center">
                  <FaTimes className="mr-1" /> Cancel
                </button>
              </div>
            ))
          }
        </CardSection>

        {/* Friends List */}
        <CardSection title="Friend List" icon={<FaUserFriends className="text-red-500 w-5 h-5 mr-2" />}>
          {currentUser && (
            <div className="flex justify-between items-center mb-2 p-3 rounded-lg bg-gray-200 dark:bg-white/5 border border-transparent dark:border-white/10">
              <span className="text-gray-900 dark:text-white font-semibold">{currentUser.user.username} (You)</span>
            </div>
          )}
          {friends.length === 0 ? <p className="text-gray-500 dark:text-gray-400">No friends yet</p> :
            friends.map(f => (
              <div key={f.id} className="flex justify-between items-center mb-2 p-3 rounded-lg bg-gray-200 dark:bg-white/5 border border-transparent dark:border-white/10">
                <Link to={`/profile/${f.friend.id}`} className="text-gray-900 dark:text-white hover:underline">
                  {f.friend.name} (@{f.friend.username})
                </Link>
                <button onClick={() => handleUnfriend(f.id)} className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded flex items-center">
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
    <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">{icon}{title}</h2>
      <div className="space-y-2">{children}</div>
    </div>
  );
}
