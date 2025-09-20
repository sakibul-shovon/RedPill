<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\SendOtpController;

class VerificationController extends Controller
{
    public function sendOtp(Request $request)
    {
        // Delegate to the consolidated SendOtpController to avoid duplicate logic
        $sender = new SendOtpController();
        return $sender->send($request);
    }
}
