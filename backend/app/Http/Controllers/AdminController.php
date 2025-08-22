<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;

class AdminController extends Controller
{
    // Change role of a user
    public function changeRole(Request $request)
    {
        echo "ok";
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'role' => 'required|in:0,1',
        ]);


        $user = User::find($request->user_id);
        $user->role = $request->role;
        $user->save();

        return response()->json([
            'message' => 'User role updated successfully',
            'user' => $user
        ]);
    }
}
