<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PengaturanController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('settings/index', [
            'semester' => $request->query('semester') === 'ganjil' ? 'ganjil' : 'genap',
        ]);
    }

    public function update(): void {}
}
