<?php

/*
 * Vercel entry point. The vercel-php runtime only serves files in api/,
 * so every request is routed here and handed to Laravel's normal front
 * controller. Vercel's filesystem is read-only apart from /tmp, which is
 * why the compiled views and caches point there (see vercel.json).
 */
require __DIR__.'/../public/index.php';
