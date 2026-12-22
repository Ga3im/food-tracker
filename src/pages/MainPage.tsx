import { useState } from "react";
import { Options } from "../components/OptionsTab";
import { History } from "../components/HistoryTab";
import { WeightTab } from "../components/WeightTab";

export const MainPage = () => {
  const [activeTab, setActiveTab] = useState<string>(() => sessionStorage.getItem("activeTab") ?? "actions");

  const handleSaveTab = (value: string) => {
    setActiveTab(value);
    sessionStorage.setItem("activeTab", value);
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 p-2 font-sans">
      {/* Вкладки */}
      <div className="flex border-indigo-600 pb-2 border-t">
        <div
          onClick={() => handleSaveTab("actions")}
          className={`px-2 cursor-pointer ${activeTab === "actions" ? "bg-linear-to-b from-indigo-600/50" : ""}`}
        >
          Дневник
        </div>
        <div
          onClick={() => handleSaveTab("history")}
          className={`px-2 cursor-pointer ${activeTab === "history" ? "bg-linear-to-b from-indigo-600/50" : ""}`}
        >
          История
        </div>
        <div
          onClick={() => handleSaveTab("weight")}
          className={`px-2 cursor-pointer ${activeTab === "weight" ? "bg-linear-to-b from-indigo-600/50" : ""}`}
        >
          Вес
        </div>
      </div>

      {activeTab === "actions" && <Options />}

      {activeTab === "history" && <History />}

      {activeTab === "weight" && <WeightTab />}

      {/* {activeTab === "both" && (
        <div className="md:grid md:grid-cols-2">
          <History />
          <Options />
        </div>
      )} */}
    </div>
  );
};
