<?php

namespace App\Actions\Fortify;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\ResetsUserPasswords;
use Laravel\Fortify\Contracts\UpdatesUserPasswords;

class UpdateUserPassword implements ResetsUserPasswords, UpdatesUserPasswords
{
    use PasswordValidationRules;

    /**
     * Validate and update the user's password.
     *
     * @param  array<string, string>  $input
     *
     * @throws ValidationException
     */
    public function update(User $user, array $input): void
    {
        abort_unless($user->canAccessPortal(), 403);
        Validator::make($input, [
            'current_password' => ['required', 'string', 'current_password:web'],
            'password' => [...$this->passwordRules(), 'different:current_password'],
        ], [
            'current_password.current_password' => __('The provided password does not match your current password.'),
        ])->validateWithBag('updatePassword');

        $this->savePassword($user, $input['password']);
    }

    /** @param array{password: string, password_confirmation: string} $input */
    public function reset(User $user, array $input): void
    {
        Validator::make($input, ['password' => $this->passwordRules()])->validate();
        if ($user->wajib_ganti_password && Hash::check($input['password'], $user->password)) {
            throw ValidationException::withMessages(['password' => 'Pilih kata sandi yang berbeda dari sebelumnya.']);
        }
        $this->savePassword($user, $input['password']);
    }

    private function savePassword(User $user, string $password): void
    {
        $user->forceFill([
            'password' => Hash::make($password),
            'wajib_ganti_password' => false,
        ])->save();
    }
}
