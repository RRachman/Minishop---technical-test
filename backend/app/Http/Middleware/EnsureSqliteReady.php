<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\HttpFoundation\Response;

class EnsureSqliteReady
{
    public function handle(Request $request, Closure $next): Response
    {
        if (config('database.default') === 'sqlite' && ! Schema::hasTable('products')) {
            Artisan::call('migrate', ['--force' => true]);
            Artisan::call('db:seed', ['--force' => true]);
        }

        return $next($request);
    }
}
