import { useState } from "react";
import { Options } from "../components/OptionsTab";
import { History } from "../components/HistoryTab";
import { WeightTab } from "../components/WeightTab";

export const MainPage = () => {
  const tabs = [
    { id: "actions", label: "Дневник" },
    { id: "history", label: "История" },
    { id: "weight", label: "Вес" },
  ];
  const [activeTab, setActiveTab] = useState<string>(() => sessionStorage.getItem("activeTab") ?? "actions");
  const [touchStart, setTouchStart] = useState<{
    x: number;
    y: number;
    time: number;
  } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) =>
    setTouchStart({
      ...touchStart,
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
      time: Date.now(),
    });

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart) return;
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const touchEndTime = Date.now();

    const horizontal = touchStart.x - touchEndX;
    const vertical = touchStart.y - touchEndY;
    const duration = touchEndTime - touchStart.time;

    const minSpeed = 0.5; // 0.5px за 1мс
    const isFastSwipe = duration < 300 && Math.abs(horizontal) / duration > minSpeed;
    const currentIndex = tabs.findIndex((tab) => activeTab === tab.id);
    // Свайп влево
    if (isFastSwipe && horizontal > 50 && Math.abs(vertical) < Math.abs(horizontal)) {
      if (currentIndex === tabs.length - 1) {
        setActiveTab(tabs[0].id);
      } else {
        setActiveTab(tabs[currentIndex + 1].id);
      }
    }
    // Свайп вправо
    if (isFastSwipe && horizontal < -50 && Math.abs(vertical) < Math.abs(horizontal)) {
      if (currentIndex === 0) {
        setActiveTab(tabs[tabs.length - 1].id);
      } else {
        setActiveTab(tabs[currentIndex - 1].id);
      }
    }
    setTouchStart(null);
  };

  const handleSaveTab = (value: string) => {
    setActiveTab(value);
    sessionStorage.setItem("activeTab", value);
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="min-h-screen dark:bg-slate-950 bg-slate-50 px-4 p-2 font-sans"
    >
      {/* Вкладки */}
      <div className="flex border-indigo-600 pb-2 border-t">
        {tabs.map((tab) => (
          <div
            onClick={() => handleSaveTab(tab.id)}
            className={`px-2 cursor-pointer ${activeTab === tab.id ? "bg-linear-to-b from-indigo-600/50" : ""}`}
          >
            {tab.label}
          </div>
        ))}
      </div>

      {activeTab === "actions" && <Options />}

      {activeTab === "history" && <History />}

      {activeTab === "weight" && <WeightTab />}
    </div>
  );
};
