<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if ($user === null || ! $user->canLogin()) {
            abort(403, 'Akun Anda tidak aktif atau tidak memiliki akses.');
        }

        if (! in_array($user->role, $roles, true)) {
            abort(403, 'Anda tidak memiliki izin untuk mengakses halaman ini.');
        }

        if ($user->wajib_ganti_password) {
            return to_route('password.force');
        }

        return $next($request);
    }
}
