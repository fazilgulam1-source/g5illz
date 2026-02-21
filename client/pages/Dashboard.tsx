import { useEffect, useState } from "react";
import { useStore } from "@/hooks/useStore";
import { Layout } from "@/components/Layout";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const store = useStore();
  const [, setRefresh] = useState(0);

  // Refresh UI every second for live timers
  useEffect(() => {
    const timer = setInterval(() => {
      setRefresh((r) => r + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleStartSession = (assetId: number) => {
    if (window.confirm(`Start session for ${store.assets.find(a => a.id === assetId)?.name}?`)) {
      store.startSession(assetId);
    }
  };

  const handleStopSession = (assetId: number) => {
    const session = store.activeSessions[assetId];
    if (!session) return;
    const asset = store.assets.find((a) => a.id === assetId);
    if (!asset) return;

    const end = Date.now();
    let durationHours = (end - session.start) / 1000 / 60 / 60;
    if (durationHours < 0) durationHours = 0;

    const baseCost = durationHours * asset.rate;
    const joystickCost = asset.type === "ps5" ? durationHours * session.joysticks * 50 : 0;
    const drinksCost = session.drinks.reduce((acc, d) => acc + d.price, 0);
    const total = Math.round(baseCost + joystickCost + drinksCost);

    if (window.confirm(`Checkout ${asset.name}?\nTotal Bill: ₹${total}`)) {
      store.stopSession(assetId);
    }
  };

  const handleEditTime = (assetId: number) => {
    const session = store.activeSessions[assetId];
    const currentObj = new Date(session.start);
    const currentHHMM = currentObj.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    const newTime = prompt(
      "Edit session start time (HH:MM in 24-hour format):",
      currentHHMM
    );

    if (newTime && /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(newTime)) {
      store.editStartTime(assetId, newTime);
    } else if (newTime !== null) {
      alert("Invalid format! Please use standard HH:MM (e.g., 14:30 or 09:15).");
    }
  };

  if (store.assets.length === 0) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-500">Loading...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <h2 className="text-3xl font-bold">Live Arena</h2>
      </div>

      <div className="card-grid">
        {store.assets.map((asset) => {
          const session = store.activeSessions[asset.id];

          if (!session) {
            // AVAILABLE
            return (
              <div key={asset.id} className="session-card">
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-primary">
                      {asset.name}
                    </h3>
                    <p className="text-sm text-gray-600">₹{asset.rate}/hr</p>
                  </div>
                  <span className="badge available">Available</span>
                </div>
                <button
                  onClick={() => handleStartSession(asset.id)}
                  className="btn btn-success w-full py-3 text-base"
                >
                  Start Session
                </button>
              </div>
            );
          }

          // RUNNING
          const now = Date.now();
          let durHrs = (now - session.start) / 1000 / 60 / 60;
          if (durHrs < 0) durHrs = 0;

          const baseCost = durHrs * asset.rate;
          const joystickCost =
            asset.type === "ps5" ? durHrs * session.joysticks * 50 : 0;
          const drinksCost = session.drinks.reduce((acc, d) => acc + d.price, 0);
          const total = Math.round(baseCost + joystickCost + drinksCost);

          const startTimeStr = new Date(session.start).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });

          const addedDrinksMap: Record<
            string,
            { count: number; price: number }
          > = {};
          session.drinks.forEach((d) => {
            if (!addedDrinksMap[d.name]) {
              addedDrinksMap[d.name] = { count: 0, price: d.price };
            }
            addedDrinksMap[d.name].count++;
          });

          return (
            <div key={asset.id} className="session-card running">
              <div className="mb-3 flex items-start justify-between">
                <h3 className="text-lg font-bold text-primary">
                  {asset.name}
                </h3>
                <span className="badge busy">Running</span>
              </div>

              <div className="stat-box">
                <div className="stat-row">
                  <span className="text-sm">Started</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{startTimeStr}</span>
                    <button
                      onClick={() => handleEditTime(asset.id)}
                      className="text-sm hover:opacity-70"
                      title="Edit Start Time"
                    >
                      ✏️
                    </button>
                  </div>
                </div>
                <div className="stat-row">
                  <span className="text-sm">Time</span>
                  <span className="font-semibold">{(durHrs * 60).toFixed(0)} min</span>
                </div>
                <div className="stat-row">
                  <span className="text-sm">Base Cost</span>
                  <span className="text-sm">₹{baseCost.toFixed(0)}</span>
                </div>
                {asset.type === "ps5" && (
                  <div className="stat-row">
                    <span className="text-sm">Extras</span>
                    <span className="text-sm">₹{joystickCost.toFixed(0)}</span>
                  </div>
                )}
                <div className="stat-row">
                  <span className="text-sm">Items Cost</span>
                  <span className="text-sm">₹{drinksCost}</span>
                </div>
                <div className="stat-total">
                  <span className="text-sm font-bold uppercase">Total Due</span>
                  <span className="text-primary">₹{total}</span>
                </div>
              </div>

              {asset.type === "ps5" && (
                <div className="stat-row mt-3 rounded-lg border border-border bg-white p-3">
                  <span className="text-sm font-semibold">
                    Extra Joysticks:{" "}
                    <span className="text-primary">
                      {session.joysticks}
                    </span>
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => store.updateJoysticks(asset.id, -1)}
                      className="btn btn-ghost px-3 py-1"
                    >
                      -
                    </button>
                    <button
                      onClick={() => store.updateJoysticks(asset.id, 1)}
                      className="btn btn-ghost px-3 py-1"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {session.drinks.length > 0 && (
                <div className="mt-4 rounded-lg border border-border bg-slate-50 p-3">
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-600">
                    Added Items
                  </div>
                  {Object.entries(addedDrinksMap).map(([name, data]) => (
                    <div
                      key={name}
                      className="mb-2 flex items-center justify-between text-sm"
                    >
                      <span>
                        {name}{" "}
                        <span className="text-xs text-gray-600">
                          x{data.count}
                        </span>
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">
                          ₹{data.price * data.count}
                        </span>
                        <button
                          onClick={() => store.removeDrink(asset.id, name)}
                          className="btn btn-ghost px-2 py-1 text-sm font-bold"
                        >
                          -
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 border-t border-dashed border-border pt-4">
                <div className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-600">
                  Quick Add Items
                </div>
                <div className="flex flex-wrap gap-2">
                  {store.menu.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => store.addDrink(asset.id, idx)}
                      className="btn btn-ghost px-3 py-1 text-xs"
                    >
                      {item.name} <span className="opacity-60">₹{item.price}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleStopSession(asset.id)}
                className="btn btn-danger mt-6 w-full py-3 text-base font-bold"
              >
                Stop & Checkout
              </button>
            </div>
          );
        })}
      </div>
    </Layout>
  );
}
