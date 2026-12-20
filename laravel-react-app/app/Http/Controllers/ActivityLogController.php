<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    public function index(Request $request): Response
    {
        $userId = $request->integer('user');
        $action = $request->string('action')->trim()->limit(100, '')->toString();
        $from = $request->date('from');
        $to = $request->date('to');
        $fromDate = $from?->toDateString();
        $toDate = $to?->toDateString();

        if ($fromDate && $toDate && $fromDate > $toDate) {
            [$fromDate, $toDate] = [$toDate, $fromDate];
        }

        $logs = ActivityLog::query()
            ->with('user')
            ->when($userId > 0, fn ($query) => $query->where('user_id', $userId))
            ->when($action !== '', fn ($query) => $query->whereLike('action', '%'.$action.'%'))
            ->when($fromDate, fn ($query) => $query->whereDate('timestamp', '>=', $fromDate))
            ->when($toDate, fn ($query) => $query->whereDate('timestamp', '<=', $toDate))
            ->recent()
            ->paginate(20)
            ->withQueryString();

        $logs->getCollection()->transform(fn (ActivityLog $log): array => [
            'id' => $log->log_id,
            'userId' => $log->user_id,
            'userName' => $log->user?->name ?? 'Deleted user',
            'action' => $log->action,
            'timestamp' => $log->timestamp->toISOString(),
        ]);

        return Inertia::render('logs/index', [
            'logs' => $logs,
            'users' => User::query()
                ->orderBy('name')
                ->get(['user_id', 'name', 'email'])
                ->map(fn ($user): array => [
                    'id' => $user->user_id,
                    'name' => $user->name,
                ]),
            'filters' => [
                'user' => $userId > 0 ? $userId : null,
                'action' => $action,
                'from' => $fromDate,
                'to' => $toDate,
            ],
        ]);
    }
}
