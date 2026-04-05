# Q4 — Optimize a slow React component and prevent unnecessary re-renders

## Problem

The original component recalculated totals on every render and passed inline functions to child components, causing unnecessary re-renders.

## Before

function Dashboard({ campaigns }) {
  const totalSpend = campaigns.reduce((sum, c) => sum + c.spend, 0);

  return (
    <div>
      <SearchBar onSearch={(value) => console.log(value)} />
      <KpiCard title="Spend" value={totalSpend} />
    </div>
  );
}


## Solved: 

import React, { useCallback, useMemo, useState } from "react";

const SearchBar = React.memo(function SearchBar({ value, onChange, onSearch }) {
return (
<input
value={value}
onChange={onChange}
placeholder="Search campaigns..."
className="border rounded px-3 py-2"
/>
);
});

const KpiCard = React.memo(function KpiCard({ title, value }) {
return (
<div className="rounded-xl bg-white p-4 shadow">
<p className="text-sm text-gray-500">{title}</p>
<h3 className="text-xl font-bold">{value}</h3>
</div>
);
});

function Dashboard({ campaigns }) {
const [query, setQuery] = useState("");

const totalSpend = useMemo(() => {
return campaigns.reduce((sum, c) => sum + c.spend, 0);
}, [campaigns]);

const handleChange = useCallback((e) => {
setQuery(e.target.value);
}, []);

const handleSearch = useCallback((value) => {
console.log("Searching:", value);
}, []);

return (
<div>
<SearchBar value={query} onChange={handleChange} onSearch={handleSearch} />
<KpiCard title="Spend" value={totalSpend} />
</div>
);
}

export default Dashboard;

