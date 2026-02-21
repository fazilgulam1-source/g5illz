import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [time, setTime] = useState<string>("00:00:00");
  const [activeTab, setActiveTab] = useState<string>("");

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTime(now.toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const tabs = [
    { id: "dashboard", icon: "⚄", title: "Dashboard", path: "/" },
    { id: "inventory", icon: "🍹", title: "Inventory", path: "/inventory" },
    { id: "reports", icon: "📈", title: "Reports", path: "/reports" },
    { id: "settings", icon: "⚙️", title: "Settings", path: "/settings" },
  ];

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="flex items-center gap-2">
          <h1 className="app-brand">
            G5 <span className="font-light">ARENA</span>{" "}
            <span className="text-xs font-normal text-gray-500">v3.1.0</span>
          </h1>
        </div>
        <div className="font-mono text-sm font-semibold text-gray-500">
          {time}
        </div>
      </header>

      {/* Main Container */}
      <div className="app-main">
        {/* Sidebar */}
        <aside className="app-sidebar">
          {tabs.map((tab) => (
            <Link
              key={tab.id}
              to={tab.path}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "nav-item",
                activeTab === tab.id && "active"
              )}
              title={tab.title}
            >
              {tab.icon}
            </Link>
          ))}
        </aside>

        {/* Content */}
        <main className="app-content">
          {children}
        </main>
      </div>
    </div>
  );
}
