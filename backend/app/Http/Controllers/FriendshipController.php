<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Friendship;
use Illuminate\Support\Facades\Auth;

class FriendshipController extends Controller
{
    // Send a friend request
    public function sendRequest($receiverId)
    {
        $userId = Auth::id();

        if ($userId == $receiverId) {
            return response()->json(['message' => 'You cannot add yourself'], 400);
        }

        // Check if there is an active pending request or already accepted friendship
        $exists = Friendship::where(function ($q) use ($userId, $receiverId) {
            $q->where('requester_id', $userId)
                ->where('receiver_id', $receiverId)
                ->whereIn('status', ['pending', 'accepted']);
        })->orWhere(function ($q) use ($userId, $receiverId) {
            $q->where('requester_id', $receiverId)
                ->where('receiver_id', $userId)
                ->whereIn('status', ['pending', 'accepted']);
        })->first();

        if ($exists) {
            return response()->json(['message' => 'Friend request already exists or you are already friends'], 400);
        }

        // Create new request or revive a declined one
        $friendship = Friendship::updateOrCreate(
            [
                'requester_id' => $userId,
                'receiver_id' => $receiverId
            ],
            ['status' => 'pending']
        );

        return response()->json($friendship, 201);
    }

    // Accept a friend request
    public function acceptRequest($id)
    {
        $friendship = Friendship::where('id', $id)
            ->where('receiver_id', Auth::id())
            ->where('status', 'pending')
            ->firstOrFail();

        $friendship->update(['status' => 'accepted']);

        return response()->json(['message' => 'Friend request accepted']);
    }

    // Decline a friend request
    public function declineRequest($id)
    {
        $friendship = Friendship::where('id', $id)
            ->where('receiver_id', Auth::id())
            ->where('status', 'pending')
            ->firstOrFail();

        // Instead of deleting, mark as declined
        $friendship->update(['status' => 'declined']);

        return response()->json(['message' => 'Friend request declined']);
    }

    // Remove a friend / cancel request
    public function remove($id)
    {
        $friendship = Friendship::findOrFail($id);
        $userId = Auth::id();

        if (!in_array($userId, [$friendship->requester_id, $friendship->receiver_id])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $friendship->delete();

        return response()->json(['message' => 'Friend removed']);
    }

    // List accepted friends
    // In FriendshipController
    public function list()
    {
        $userId = Auth::id();

        $friendships = Friendship::where('status', 'accepted')
            ->where(function ($q) use ($userId) {
                $q->where('requester_id', $userId)
                    ->orWhere('receiver_id', $userId);
            })
            ->with(['requester', 'receiver'])
            ->get();

        // Map each friendship to include 'friend' = the other user
        $friends = $friendships->map(function ($friendship) use ($userId) {
            $friend = $friendship->requester_id === $userId
                ? $friendship->receiver
                : $friendship->requester;

            return [
                'id' => $friendship->id,
                'status' => $friendship->status,
                'created_at' => $friendship->created_at,
                'updated_at' => $friendship->updated_at,
                'friend' => $friend,
            ];
        });

        return response()->json($friends);
    }


    // List incoming pending requests
    public function pending()
    {
        $userId = Auth::id();

        $requests = Friendship::where('receiver_id', $userId)
            ->where('status', 'pending')
            ->with('requester')
            ->get();

        // Map to include 'friend' = requester
        $pending = $requests->map(function ($request) {
            return [
                'id' => $request->id,
                'status' => $request->status,
                'created_at' => $request->created_at,
                'updated_at' => $request->updated_at,
                'friend' => $request->requester,
            ];
        });

        return response()->json($pending);
    }


    // List outgoing pending requests
    public function outgoing()
    {
        $userId = Auth::id();

        $requests = Friendship::where('requester_id', $userId)
            ->where('status', 'pending')
            ->with('receiver')
            ->get();

        // Map to include 'friend' = receiver
        $outgoing = $requests->map(function ($request) {
            return [
                'id' => $request->id,
                'status' => $request->status,
                'created_at' => $request->created_at,
                'updated_at' => $request->updated_at,
                'friend' => $request->receiver,
            ];
        });

        return response()->json($outgoing);
    }
}
