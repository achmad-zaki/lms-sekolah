<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ImageUploadHelper
{
    public static function store(?UploadedFile $file, string $directory, ?string $existingPath = null): ?string
    {
        if ($file === null) {
            return filled($existingPath) ? $existingPath : null;
        }

        self::deleteIfLocal($existingPath);

        $storedPath = $file->store($directory, 'public');

        return $storedPath !== false ? "/storage/{$storedPath}" : $existingPath;
    }

    public static function deleteIfLocal(?string $publicPath): void
    {
        if (! filled($publicPath) || ! Str::startsWith($publicPath, '/storage/')) {
            return;
        }

        $relativePath = Str::after($publicPath, '/storage/');
        if ($relativePath !== '' && Storage::disk('public')->exists($relativePath)) {
            Storage::disk('public')->delete($relativePath);
        }
    }
}
