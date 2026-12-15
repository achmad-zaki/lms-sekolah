<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->firstOrCreate(
            ['email' => 'admin@sekolah.sch.id'],
            [
                'name' => 'Admin LMS Sekolah',
                'password' => bcrypt('password'),
            ],
        );

        $this->call(LmsDemoSeeder::class);
    }
}
