import { useEffect, useState } from "react";
import DashboardPage from "./pages/DashboardPage";
import BriefPage from "./pages/BriefPage";

function App() {
    const [page, setPage] = useState("dashboard");
    const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

    useEffect(() => {
        if (dark) {
            document.documentElement.classList.add("dark");
            localStorage.setItem("theme", "dark");
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.setItem("theme", "light");
        }
    }, [dark]);

    return (
        <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-white">
            <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
                    <div>
                        <h1 className="text-lg font-bold sm:text-xl">Advertising Agency Assessment</h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Dashboard + AI Brief Builder
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setPage("dashboard")}
                            className={`rounded-xl px-4 py-2 text-sm font-medium ${
                                page === "dashboard"
                                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                                    : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            }`}
                        >
                            Dashboard
                        </button>

                        <button
                            onClick={() => setPage("brief")}
                            className={`rounded-xl px-4 py-2 text-sm font-medium ${
                                page === "brief"
                                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                                    : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            }`}
                        >
                            AI Brief Builder
                        </button>

                        <button
                            onClick={() => setDark((prev) => !prev)}
                            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-slate-900"
                        >
                            {dark ? "Light" : "Dark"}
                        </button>
                    </div>
                </div>
            </header>

            {page === "dashboard" ? <DashboardPage /> : <BriefPage />}
        </div>
    );
}

export default App;