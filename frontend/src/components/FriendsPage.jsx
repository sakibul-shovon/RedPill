import React, { useEffect, useState } from "react";
import { friendsApi } from "../api/friendsApi";

export default function Friends() {
  const [friends, setFriends] = useState([]);
  const [pending, setPending] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    setFriends(await friendsApi.getFriends());
    setPending(await friendsApi.getPending());
    setOutgoing(await friendsApi.getOutgoing());
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleAccept = async (id) => { await friendsApi.acceptRequest(id); fetchData(); };
  const handleDecline = async (id) => { await friendsApi.declineRequest(id); fetchData(); };
  const handleUnfriend = async (id) => { await friendsApi.removeFriend(id); fetchData(); };
  const handleCancel = async (id) => { await friendsApi.removeFriend(id); fetchData(); };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Friends System</h1>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Pending Requests</h2>
        {pending.map(r => (
          <div key={r.id} className="flex justify-between mb-2">
            <span>{r.requester.name}</span>
            <div>
              <button onClick={() => handleAccept(r.id)}>Accept</button>
              <button onClick={() => handleDecline(r.id)}>Decline</button>
            </div>
          </div>
        ))}
        {!pending.length && <p>No pending requests</p>}
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Outgoing Requests</h2>
        {outgoing.map(r => (
          <div key={r.id} className="flex justify-between mb-2">
            <span>{r.receiver.name}</span>
            <button onClick={() => handleCancel(r.id)}>Cancel</button>
          </div>
        ))}
        {!outgoing.length && <p>No outgoing requests</p>}
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2">Friends List</h2>
        {friends.map(f => {
          const friendUser = f.requester.id === parseInt(localStorage.getItem("userId")) ? f.receiver : f.requester;
          return (
            <div key={f.id} className="flex justify-between mb-2">
              <span>{friendUser.name}</span>
              <button onClick={() => handleUnfriend(f.id)}>Unfriend</button>
            </div>
          );
        })}
        {!friends.length && <p>No friends yet</p>}
      </section>
    </div>
  );
}
