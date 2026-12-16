<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ImageUploadHelper
{
    public static function store(?UploadedFile $file, string $directory, ?string $path = null, ?string $original = null): ?string
    {
        if ($file === null) {
            if ($path !== null && str_starts_with($path, '/storage/') && $path !== $original) {
                throw ValidationException::withMessages(['file' => 'Unggah gambar baru untuk mengganti berkas lokal.']);
            }

            return $path ?? $original;
        }

        $storedPath = $file->store($directory, 'public');
        if ($storedPath === false) {
            throw ValidationException::withMessages(['file' => 'Gambar gagal disimpan. Coba lagi.']);
        }

        return "/storage/{$storedPath}";
    }

    public static function deleteIfLocal(?string $publicPath, string $directory, ?string $replacement = null): void
    {
        if ($publicPath === null || $publicPath === $replacement || ! str_starts_with($publicPath, "/storage/{$directory}/")) {
            return;
        }

        $relativePath = Str::after($publicPath, '/storage/');
        if (dirname($relativePath) === $directory && preg_match('/^[a-zA-Z0-9]{40}\.(jpg|jpeg|png|webp)$/D', basename($relativePath))) {
            DB::afterCommit(fn () => Storage::disk('public')->delete($relativePath));
        }
    }
}
