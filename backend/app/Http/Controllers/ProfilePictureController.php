<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Cloudinary\Api\Upload\UploadApi;
use Cloudinary\Cloudinary;
use App\Models\ProfilePicture;
use Illuminate\Support\Facades\Auth;

class ProfilePictureController extends Controller
{
    // Existing method for uploading a file
    public function upload(Request $request)
    {
        $validated = $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        if (!$request->hasFile('image')) {
            return response()->json(['error' => 'No file uploaded.'], 400);
        }

        $image = $request->file('image');

        if (!$image->isValid()) {
            return response()->json(['error' => 'Invalid file upload'], 400);
        }

        // Initialize Cloudinary
        $cloudinary = new Cloudinary([
            'cloud' => [
                'cloud_name' => env('CLOUDINARY_CLOUD_NAME'),
                'api_key' => env('CLOUDINARY_API_KEY'),
                'api_secret' => env('CLOUDINARY_API_SECRET'),
            ]
        ]);

        try {
            // Upload image to Cloudinary
            $uploadedImage = $cloudinary->uploadApi()->upload($image->getRealPath(), [
                'folder' => 'profile_pictures'
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to upload image to Cloudinary', 'message' => $e->getMessage()], 500);
        }

        // Save the image URL in the database
        $profilePicture = ProfilePicture::updateOrCreate(
            ['user_id' => Auth::id()],
            ['image_url' => $uploadedImage['secure_url']]
        );

        return response()->json([
            'status' => 'success',
            'image_url' => $profilePicture->image_url
        ]);
    }

    public function uploadFromUrl(Request $request)
{
    // Validate the image URL
    $validated = $request->validate([
        'image_url' => 'required|url',
    ]);

    $imageUrl = $request->input('image_url');

    // Initialize Cloudinary
    $cloudinary = new Cloudinary([
        'cloud' => [
            'cloud_name' => env('CLOUDINARY_CLOUD_NAME'),
            'api_key' => env('CLOUDINARY_API_KEY'),
            'api_secret' => env('CLOUDINARY_API_SECRET'),
        ]
    ]);

    try {
        // Upload image from URL to Cloudinary
        $uploadedImage = $cloudinary->uploadApi()->upload($imageUrl, [
            'folder' => 'profile_pictures',
        ]);
    } catch (\Exception $e) {
        return response()->json(['error' => 'Failed to upload image from URL to Cloudinary', 'message' => $e->getMessage()], 500);
    }

    // Save the image URL in the database
    $profilePicture = ProfilePicture::updateOrCreate(
        ['user_id' => Auth::id()],
        ['image_url' => $uploadedImage['secure_url']]
    );

    return response()->json([
        'status' => 'success',
        'image_url' => $profilePicture->image_url
    ]);
}

}
