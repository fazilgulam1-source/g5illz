import { useState, useEffect } from "react";

export interface Asset {
  id: number;
  name: string;
  type: "pool" | "ps5" | "other";
  rate: number;
}

export interface MenuItem {
  name: string;
  price: number;
}

export interface Session {
  start: number;
  drinks: MenuItem[];
  joysticks: number;
}

export interface HistoryRecord {
  id: number;
  assetName: string;
  start: string;
  end: string;
  duration: string;
  total: number;
  details: string;
}

const DEFAULT_ASSETS: Asset[] = [
  { id: 0, name: "English (T1)", type: "pool", rate: 300 },
  { id: 1, name: "French (T2)", type: "pool", rate: 200 },
  { id: 2, name: "French (T3)", type: "pool", rate: 200 },
  { id: 3, name: "PS5 1", type: "ps5", rate: 150 },
  { id: 4, name: "PS5 2", type: "ps5", rate: 150 },
  { id: 5, name: "Other", type: "other", rate: 180 },
];

const DEFAULT_ITEMS: MenuItem[] = [
  { name: "Cola", price: 40 },
  { name: "Water", price: 20 },
  { name: "Energy Drink", price: 100 },
  { name: "Tea/Coffee", price: 20 },
  { name: "Snacks", price: 30 },
  { name: "Juice", price: 50 },
];

export function useStore() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [activeSessions, setActiveSessions] = useState<Record<number, Session>>({});
  const [history, setHistory] = useState<HistoryRecord[]>([]);

  // Initialize from localStorage
  useEffect(() => {
    const savedAssets = localStorage.getItem("g5_assets_v31");
    const savedMenu = localStorage.getItem("g5_menu_v31");
    const savedActive = localStorage.getItem("g5_active_v31");
    const savedHistory = localStorage.getItem("g5_history_v31");

    setAssets(savedAssets ? JSON.parse(savedAssets) : DEFAULT_ASSETS);
    setMenu(savedMenu ? JSON.parse(savedMenu) : DEFAULT_ITEMS);
    setActiveSessions(savedActive ? JSON.parse(savedActive) : {});
    setHistory(savedHistory ? JSON.parse(savedHistory) : []);
  }, []);

  // Persist assets
  useEffect(() => {
    if (assets.length > 0) {
      localStorage.setItem("g5_assets_v31", JSON.stringify(assets));
    }
  }, [assets]);

  // Persist menu
  useEffect(() => {
    if (menu.length > 0) {
      localStorage.setItem("g5_menu_v31", JSON.stringify(menu));
    }
  }, [menu]);

  // Persist active sessions
  useEffect(() => {
    localStorage.setItem("g5_active_v31", JSON.stringify(activeSessions));
  }, [activeSessions]);

  // Persist history
  useEffect(() => {
    localStorage.setItem("g5_history_v31", JSON.stringify(history));
  }, [history]);

  const getLocalDateString = (timestamp: number): string => {
    const d = new Date(timestamp);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const startSession = (assetId: number) => {
    setActiveSessions((prev) => {
      if (prev[assetId]) return prev;
      return {
        ...prev,
        [assetId]: {
          start: Date.now(),
          drinks: [],
          joysticks: 0,
        },
      };
    });
  };

  const stopSession = (assetId: number) => {
    const session = activeSessions[assetId];
    const asset = assets.find((a) => a.id === assetId);
    if (!session || !asset) return;

    const end = Date.now();
    let durationHours = (end - session.start) / 1000 / 60 / 60;
    if (durationHours < 0) durationHours = 0;

    const baseCost = durationHours * asset.rate;
    const joystickCost =
      asset.type === "ps5"
        ? durationHours * session.joysticks * 50
        : 0;
    const drinksCost = session.drinks.reduce((acc, d) => acc + d.price, 0);
    const total = Math.round(baseCost + joystickCost + drinksCost);

    const record: HistoryRecord = {
      id: Date.now(),
      assetName: asset.name,
      start: new Date(session.start).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
      end: new Date(end).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
      duration: `${(durationHours * 60).toFixed(0)} min`,
      total,
      details: `Time: ₹${Math.round(baseCost)} | Extras: ₹${Math.round(
        joystickCost
      )} | Items: ₹${drinksCost}`,
    };

    setHistory((prev) => [record, ...prev]);
    setActiveSessions((prev) => {
      const updated = { ...prev };
      delete updated[assetId];
      return updated;
    });
  };

  const editStartTime = (assetId: number, newTimeStr: string) => {
    setActiveSessions((prev) => {
      const session = prev[assetId];
      if (!session) return prev;

      const currentObj = new Date(session.start);
      const [hrs, mins] = newTimeStr.split(":").map(Number);
      currentObj.setHours(hrs, mins, 0, 0);

      if (currentObj.getTime() > Date.now()) {
        alert("Start time cannot be set to a future time.");
        return prev;
      }

      return {
        ...prev,
        [assetId]: {
          ...session,
          start: currentObj.getTime(),
        },
      };
    });
  };

  const addDrink = (assetId: number, drinkIndex: number) => {
    setActiveSessions((prev) => {
      const session = prev[assetId];
      if (!session) return prev;
      return {
        ...prev,
        [assetId]: {
          ...session,
          drinks: [...session.drinks, menu[drinkIndex]],
        },
      };
    });
  };

  const removeDrink = (assetId: number, drinkName: string) => {
    setActiveSessions((prev) => {
      const session = prev[assetId];
      if (!session) return prev;
      const index = session.drinks.map((d) => d.name).lastIndexOf(drinkName);
      if (index > -1) {
        const newDrinks = [...session.drinks];
        newDrinks.splice(index, 1);
        return {
          ...prev,
          [assetId]: {
            ...session,
            drinks: newDrinks,
          },
        };
      }
      return prev;
    });
  };

  const updateJoysticks = (assetId: number, delta: number) => {
    setActiveSessions((prev) => {
      const session = prev[assetId];
      if (!session) return prev;
      const newCount = session.joysticks + delta;
      if (newCount >= 0 && newCount <= 4) {
        return {
          ...prev,
          [assetId]: {
            ...session,
            joysticks: newCount,
          },
        };
      }
      return prev;
    });
  };

  const updateAsset = (assetId: number, name: string, rate: number) => {
    setAssets((prev) =>
      prev.map((a) => (a.id === assetId ? { ...a, name, rate } : a))
    );
  };

  const updateMenuItem = (index: number, field: "name" | "price", value: string | number) => {
    setMenu((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]: field === "price" ? parseFloat(String(value)) : value,
            }
          : item
      )
    );
  };

  const deleteMenuItem = (index: number) => {
    setMenu((prev) => prev.filter((_, i) => i !== index));
  };

  const addMenuItem = () => {
    setMenu((prev) => [...prev, { name: "New Item", price: 0 }]);
  };

  const deleteHistoryItem = (id: number) => {
    setHistory((prev) => prev.filter((h) => h.id !== id));
  };

  const getHistoryForDate = (dateStr: string): HistoryRecord[] => {
    return history.filter((h) => getLocalDateString(h.id) === dateStr);
  };

  return {
    assets,
    menu,
    activeSessions,
    history,
    startSession,
    stopSession,
    editStartTime,
    addDrink,
    removeDrink,
    updateJoysticks,
    updateAsset,
    updateMenuItem,
    deleteMenuItem,
    addMenuItem,
    deleteHistoryItem,
    getHistoryForDate,
    getLocalDateString,
  };
}
