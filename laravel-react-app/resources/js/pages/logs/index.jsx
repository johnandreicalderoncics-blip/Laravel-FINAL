import { Head, router } from '@inertiajs/react';
import StorefrontLayout from '../../layouts/StorefrontLayout';
import { routes } from '../../lib/routes';

export default function LogsIndex({ logs, users, filters }) {
    const inputClass = 'min-h-11 w-full rounded-xl bg-surface px-3';

    function filter(next) {
        router.get(routes.logs(), next, { preserveState: true, replace: true });
    }

    return (
        <StorefrontLayout>
            <Head title="Activity Logs" />
            <div className="space-y-5">
                <h1 className="text-3xl font-extrabold">Activity Logs</h1>

                <div className="grid gap-3 rounded-xl bg-card p-4 md:grid-cols-4">
                    <select
                        value={filters.user || ''}
                        onChange={(event) => filter({ ...filters, user: event.target.value })}
                        className={inputClass}
                    >
                        <option value="">All users</option>
                        {users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}
                    </select>
                    <input
                        value={filters.action}
                        placeholder="Search action"
                        onChange={(event) => filter({ ...filters, action: event.target.value })}
                        className={inputClass}
                    />
                    <input
                        type="date"
                        value={filters.from || ''}
                        onChange={(event) => filter({ ...filters, from: event.target.value })}
                        className={inputClass}
                    />
                    <input
                        type="date"
                        value={filters.to || ''}
                        onChange={(event) => filter({ ...filters, to: event.target.value })}
                        className={inputClass}
                    />
                </div>

                <div className="space-y-3">
                    {logs.data.map((log) => (
                        <div key={log.id} className="grid gap-2 rounded-xl bg-card p-4 md:grid-cols-[180px_1fr_200px] md:items-center">
                            <p className="font-bold">{log.userName || `User #${log.userId}`}</p>
                            <p>{log.action}</p>
                            <time className="text-sm text-ink-muted md:text-right" dateTime={log.timestamp}>
                                {new Date(log.timestamp).toLocaleString()}
                            </time>
                        </div>
                    ))}
                    {logs.data.length === 0 && <p className="rounded-xl bg-card py-10 text-center text-ink-muted">No activity logs found.</p>}
                </div>

                {logs.links && (
                    <div className="flex flex-wrap gap-2">
                        {logs.links.map((link, index) => (
                            <button
                                key={`${link.label}-${index}`}
                                type="button"
                                disabled={!link.url}
                                onClick={() => link.url && router.get(link.url)}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                className="min-h-10 rounded-full border border-line px-3 disabled:opacity-40"
                            />
                        ))}
                    </div>
                )}
            </div>
        </StorefrontLayout>
    );
}
