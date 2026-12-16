<?php

use App\Models\ProfilSekolah;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('public admissions contacts come from the school profile', function () {
    $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->where('contact', null));
    ProfilSekolah::query()->create(['nama_sekolah' => 'SMA', 'email' => 'ppdb@example.org', 'telepon' => '021123']);
    $this->get(route('home'))->assertInertia(fn (Assert $page) => $page
        ->where('contact.email', 'ppdb@example.org')->where('contact.telepon', '021123'));
});

test('home shows counts from the active semester and active teachers', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('landing')
            ->where('stats.active_students', 0)
            ->where('stats.active_classes', 0)
            ->where('stats.active_teachers', 0)
        );
    $this->seed(LmsDataSeeder::class);
    $this->get(route('home'))->assertInertia(fn (Assert $page) => $page
        ->where('stats.active_students', 25)
        ->where('stats.active_classes', 6)
        ->where('stats.active_teachers', 6));
});
