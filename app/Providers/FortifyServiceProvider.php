<?php

namespace App\Providers;

use App\Actions\Fortify\UpdateUserPassword;
use App\Actions\Fortify\UpdateUserProfileInformation;
use App\Http\Responses\LoginResponse;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Contracts\FailedPasswordResetLinkRequestResponse;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Laravel\Fortify\Fortify;
use Laravel\Fortify\Http\Responses\SuccessfulPasswordResetLinkRequestResponse;
use Laravel\Fortify\LoginRateLimiter;

class FortifyServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(FailedPasswordResetLinkRequestResponse::class,
            fn () => new SuccessfulPasswordResetLinkRequestResponse(Password::RESET_LINK_SENT));
        $this->app->singleton(LoginResponseContract::class, LoginResponse::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Fortify::updateUserProfileInformationUsing(UpdateUserProfileInformation::class);
        Fortify::updateUserPasswordsUsing(UpdateUserPassword::class);
        Fortify::resetUserPasswordsUsing(UpdateUserPassword::class);
        Fortify::requestPasswordResetLinkView(fn (): Response => Inertia::render('auth/password', [
            'sent' => session()->has('status'),
        ]));
        Fortify::resetPasswordView(fn (Request $request): Response => Inertia::render('auth/password', [
            'token' => $request->route('token'),
            'email' => $request->string('email')->toString(),
        ]));

        Fortify::loginView(fn (): Response => Inertia::render('auth/login'));

        Fortify::authenticateUsing(function (Request $request): ?User {
            $login = trim($request->string('username')->toString());
            $password = $request->string('password')->toString();

            if ($login === '' || $password === '') {
                return null;
            }

            $user = User::query()
                ->where('username', $login)
                ->orWhere('email', mb_strtolower($login))
                ->first();

            if ($user === null || ! $user->canLogin() || ! Hash::check($password, $user->password)) {
                return null;
            }

            if ($user->role === 'admin' && $password === 'password' && ! app()->environment('local', 'testing')) {
                return null;
            }

            return $user;
        });

        RateLimiter::for('login', function (Request $request): Limit {
            return Limit::perMinute(5)->by(app(LoginRateLimiter::class)->throttleKeyFor($request));
        });
    }
}
