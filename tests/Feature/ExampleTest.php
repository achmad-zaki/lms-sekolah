<?php

use Inertia\Testing\AssertableInertia as Assert;

test('home renders school landing page with synced stats', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('landing')
            ->where('stats.active_students', fn (int $value): bool => $value > 0)
            ->where('stats.active_classes', 9)
            ->where('stats.qualified_teachers', 42)
            ->where('stats.extracurricular_clubs', 18)
        );
});
