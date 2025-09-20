<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class SendOtpController extends Controller
{
    public function send(Request $request)
    {
        // Respect Laravel CORS middleware, but handle OPTIONS quickly
        if ($request->getMethod() === 'OPTIONS') {
            return response()->noContent(204);
        }

        $data = $request->validate([
            'email' => 'required|email',
        ]);

        $email = $data['email'];
        $otp = random_int(100000, 999999);

        // If the user exists, store a hashed token and expiry in the user_verifications table
        $user = \App\Models\User::where('email', $email)->first();
        if (!$user) {
            return response()->json(['ok' => false, 'message' => 'Email doesn\'t exist'], 422);
        }

        // Use a dedicated verification table to avoid altering users table
        $verification = \App\Models\UserVerification::updateOrCreate(
            ['user_id' => $user->id],
            [
                'email' => $email,
                'verify_token_hash' => hash('sha256', (string)$otp),
                'verify_token_expires_at' => now()->addMinutes(10),
                'last_verification_sent_at' => now(),
            ]
        );

        // Reuse existing PHPMailer setup shipped in repo
        require_once base_path('smtp/PHPMailerAutoload.php');

        $brandName = config('app.name', 'RedPill');
        $lowerBrand = strtolower($brandName);
        $supportEmail = config('mail.support_address', 'support@redpill.example');
        $logoUrl = 'https://i.imgur.com/x8qwBXu.png';

        $html = <<<HTML
            <!DOCTYPE html>
            <html>
            <body style="margin:0;padding:0;background:#f6f7fb;font-family:Arial,sans-serif;color:#111;">
                <div style="max-width:560px;margin:20px auto;background:#fff;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,.06);overflow:hidden;">
                    <div style="text-align:center;padding:24px 24px 0;">
                        <img src="$logoUrl" alt="$brandName" height="48" style="margin-bottom:12px;" />
                        <h2 style="margin:8px 0;font-size:22px;">Verify your email</h2>
                          <p style="color:#555;">Use the code below to verify your email for <strong>$brandName</strong>.</p>
                          <p style="color:#444;margin-top:8px;">welcome to $lowerBrand. your otp is: $otp</p>
                    </div>

                    <div style="padding:24px;text-align:center;">
                        <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:8px;color:#555;">Your verification code</div>
                        <div style="font-size:32px;font-weight:800;letter-spacing:.32em;background:#f9fafb;border-radius:10px;display:inline-block;padding:12px 16px;">$otp</div>
                        <p style="font-size:13px;color:#555;margin-top:12px;">This code will expire in <strong>10 minutes</strong>.<br/>If you didn’t request this, you can ignore this email.</p>
                    </div>

                    <div style="padding:0 24px 24px;border-top:1px solid #eee;font-size:12px;color:#777;">Need help? Contact us at <a href=\"mailto:$supportEmail\">$supportEmail</a><br/>© $brandName. All rights reserved.</div>
                </div>
            </body>
            </html>
            HTML;

        $alt = "welcome to $lowerBrand. your otp is: $otp\nThis code will expire in 10 minutes.\nContact: $supportEmail";

        $result = $this->smtp_mailer($email, 'Email Verification', $html, $alt);

        if ($result === 'Sent') {
            return response()->json([
                'ok' => true,
                'message' => 'OTP sent successfully',
                'email' => $email,
                'otp' => $otp, // remove in production
            ]);
        }

        // Dev fallback: don't block local testing due to SMTP setup
        $devFallback = env('OTP_DEV_FALLBACK', true) && app()->environment('local');
        if ($devFallback) {
            Log::warning('SMTP failed, returning OTP due to dev fallback', ['error' => $result]);
            return response()->json([
                'ok' => true,
                'message' => 'SMTP not configured. Returning OTP in dev.',
                'email' => $email,
                'otp' => $otp,
                'devFallback' => true,
                'error' => config('app.debug') ? $result : null,
            ]);
        }

        return response()->json(['ok' => false, 'message' => $result ?: 'Failed to send OTP'], 500);
    }

    private function smtp_mailer($to, $subject, $msg, $altBody = '')
    {
        $mail = new \PHPMailer();
        $mail->IsSMTP();
        $mail->IsHTML(true);
        $mail->CharSet = 'UTF-8';

        $host = env('MAIL_HOST', 'localhost');
        $port = (int) env('MAIL_PORT', 1025);
        $encryption = env('MAIL_ENCRYPTION', '');
        $username = env('MAIL_USERNAME');
        $password = env('MAIL_PASSWORD');
        $from = env('MAIL_FROM_ADDRESS', $username ?: 'no-reply@example.com');
        $fromName = env('MAIL_FROM_NAME', env('APP_NAME', 'Laravel'));

        $mail->Host = $host;
        $mail->Port = $port;
        if (!empty($encryption)) {
            $mail->SMTPSecure = $encryption;
        }

        if (!empty($username) && !empty($password)) {
            $mail->SMTPAuth = true;
            $mail->Username = $username;
            $mail->Password = $password;
        } else {
            $mail->SMTPAuth = false;
        }

        $mail->Timeout = (int) env('MAIL_TIMEOUT', 10);
        $mail->SMTPKeepAlive = false;

        if (env('MAIL_DEBUG', false)) {
            $mail->SMTPDebug = 2;
            $mail->Debugoutput = function ($str, $level) {
                Log::debug('SMTP: ' . $str, ['level' => $level]);
            };
        }

        $mail->setFrom($from, $fromName);
        $mail->Subject = $subject;
        $mail->Body = $msg;
        if (!empty($altBody)) {
            $mail->AltBody = $altBody;
        }
        $mail->addAddress($to);

        $mail->SMTPOptions = [
            'ssl' => [
                'verify_peer' => false,
                'verify_peer_name' => false,
                'allow_self_signed' => false,
            ],
        ];

        if (!$mail->send()) {
            Log::warning('OTP mail send failed', ['error' => $mail->ErrorInfo, 'host' => $host, 'port' => $port, 'encryption' => $encryption, 'auth' => !empty($username)]);
            return 'Error: ' . $mail->ErrorInfo;
        }
        return 'Sent';
    }
}
