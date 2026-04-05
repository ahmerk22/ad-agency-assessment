function NotificationCenter({ notifications, unreadCount, onMarkAllRead }) {
    return (
        <div className="rounded-3xl bg-white p-5 shadow-sm dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <span className="text-2xl">🔔</span>
                        {unreadCount > 0 && (
                            <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                {unreadCount}
              </span>
                        )}
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold">Notifications</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Real-time campaign alerts
                        </p>
                    </div>
                </div>

                <button
                    onClick={onMarkAllRead}
                    className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-medium dark:bg-slate-800"
                >
                    Mark all read
                </button>
            </div>

            <div className="space-y-3">
                {notifications.length === 0 ? (
                    <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        No notifications yet.
                    </div>
                ) : (
                    notifications.map((item, index) => (
                        <div
                            key={`${item.createdAt || item.created_at || index}-${index}`}
                            className={`rounded-2xl border p-4 ${
                                item.isRead
                                    ? "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                                    : "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20"
                            }`}
                        >
                            <div className="mb-1 flex items-center justify-between gap-3">
                                <p className="font-semibold">{item.title}</p>
                                <span className="rounded-full bg-slate-900 px-2 py-1 text-xs font-semibold text-white dark:bg-white dark:text-slate-900">
                  {item.severity}
                </span>
                            </div>

                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                {item.message}
                            </p>

                            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                Metric: {item.metricValue ?? item.metric_value} | Threshold:{" "}
                                {item.thresholdValue ?? item.threshold_value}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default NotificationCenter;