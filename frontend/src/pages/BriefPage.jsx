import BriefBuilder from "../components/BriefBuilder";

function BriefPage() {
    return (
        <div className="min-h-screen bg-slate-100 p-4 dark:bg-slate-950 sm:p-6">
            <div className="mx-auto max-w-7xl">
                <BriefBuilder />
            </div>
        </div>
    );
}

export default BriefPage;