import { useState, useEffect } from "react";
import { useStore } from "@/hooks/useStore";
import { Layout } from "@/components/Layout";

export default function Reports() {
  const store = useStore();
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [showRevenue, setShowRevenue] = useState<boolean>(false);

  useEffect(() => {
    const today = store.getLocalDateString(Date.now());
    setSelectedDate(today);
  }, []);

  const handleToggleRevenue = () => {
    if (!showRevenue) {
      const pwd = prompt("Enter Admin Password:");
      if (pwd === "g5786") {
        setShowRevenue(true);
      } else if (pwd !== null) {
        alert("Incorrect Password!");
      }
    } else {
      setShowRevenue(false);
    }
  };

  if (!selectedDate) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-500">Loading...</div>
        </div>
      </Layout>
    );
  }

  const dateLog = store.getHistoryForDate(selectedDate);
  const total = dateLog.reduce((s, x) => s + x.total, 0);

  return (
    <Layout>
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <h2 className="text-3xl font-bold">Revenue Reports</h2>
        <div className="flex items-center gap-4">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input py-2"
            style={{ marginBottom: 0, maxWidth: 200 }}
          />
          <button
            onClick={handleToggleRevenue}
            className="text-xl hover:opacity-70"
            title="Show/Hide Revenue"
          >
            {showRevenue ? "🔓" : "🔒"}
          </button>
        </div>
      </div>

      <div className="mb-8 flex flex-col gap-6 sm:flex-row">
        <div className="session-card flex-1 sm:min-w-64">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-600">
            Total Revenue
          </div>
          <div
            className={showRevenue ? "" : "blur-lg pointer-events-none opacity-50"}
          >
            <h1 className="text-4xl font-bold text-primary">₹{total}</h1>
          </div>
        </div>
        <div className="session-card flex-1 sm:min-w-64">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-600">
            Sessions Completed
          </div>
          <h1 className="text-4xl font-bold text-gray-900">
            {dateLog.length}
          </h1>
        </div>
      </div>

      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-600">Session History</h3>
      </div>

      {dateLog.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white py-12 text-center text-gray-600">
          No sessions recorded for this date.
        </div>
      ) : (
        <div className="space-y-3">
          {dateLog.map((record) => (
            <div key={record.id} className="session-card relative">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-lg font-bold text-gray-900">
                  {record.assetName}
                </h4>
                <span className="text-xl font-bold text-primary">
                  ₹{record.total}
                </span>
              </div>
              <p className="text-sm text-gray-600">
                {record.start} - {record.end} ({record.duration})
              </p>
              <p className="mt-2 rounded-lg bg-slate-100 py-2 px-3 text-xs text-gray-600">
                {record.details}
              </p>
              <button
                onClick={() => {
                  if (
                    window.confirm(
                      "Delete this session record?\nThis action cannot be undone."
                    )
                  ) {
                    store.deleteHistoryItem(record.id);
                  }
                }}
                className="absolute top-6 right-4 text-gray-500 transition-colors hover:text-red-600"
                title="Delete Record"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
