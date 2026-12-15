<?php

use Inertia\Testing\AssertableInertia as Assert;

test('login page renders auth login component', function () {
    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/login')
        );
});
