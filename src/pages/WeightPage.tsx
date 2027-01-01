import { useNavigate } from "react-router-dom";
import { BackButton } from "../components/BackButton";
import { useAppSelector } from "../store";
import { addMonths, format, isSameMonth, parse, subMonths } from "date-fns";
import { ru } from "date-fns/locale";
import { useState } from "react";
import { ChevronRightIcon } from "../icons/ChevronRightIcon";
import { ChevronLeftIcon } from "../icons/ChevronLeftIcon";
import { WeightChart } from "../components/WeightChart";

export const WeightPage = () => {
  // Храним полноценный объект Date вместо номера месяца
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const { weightData } = useAppSelector((state) => state.weight);
  const navigate = useNavigate();

  // isSameMonth проверяет совпадение и месяца, и года
  const monthlyWeightEntries = Object.entries(weightData)
    .map(([dateString, weight]) => ({
      date: parse(dateString, "d.MM.yy", new Date()),
      weight,
    }))
    .filter((entry) => isSameMonth(entry.date, currentDate));

  const handleLeftChevronClick = () => {
    setCurrentDate((prevDate) => subMonths(prevDate, 1));
  };

  const handleRightChevronClick = () => {
    setCurrentDate((prevDate) => addMonths(prevDate, 1));
  };

  return (
    <div className="px-6">
      <BackButton onClick={() => navigate(-1)} />

      <div className="flex justify-center items-center gap-3 pb-2">
        <button type="button" onClick={handleLeftChevronClick}>
          <ChevronLeftIcon />
        </button>
        {/* LLLL yyyy -> "декабрь 2026" */}
        <p className="text-[18px]">{format(currentDate, "LLLL yyyy", { locale: ru })}</p>
        <button type="button" onClick={handleRightChevronClick}>
          <ChevronRightIcon />
        </button>
      </div>

      <table className="w-full border-collapse mb-2">
        <thead>
          <tr className="flex justify-center border border-[#444] bg-slate-100 border-slate-200 text-[11px] font-bold uppercase text-slate-600">
            <th className="w-full dark:bg-[#555] border-r dark:text-white py-3 px-3 border-slate-200">Дата</th>
            <th className="w-full dark:bg-[#555] dark:text-white py-3 px-2 border-slate-200 text-center">Вес (кг)</th>
          </tr>
        </thead>
        <tbody>
          {monthlyWeightEntries.map((item) => (
            <tr
              key={item.date.getTime()}
              className="flex justify-center border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600"
            >
              <td className="w-full py-3 px-3 border-l border-r border-slate-200 text-center">
                {format(item.date, "d MMMM", { locale: ru })}
              </td>
              <td className="w-full py-3 px-2 border-r border-slate-200 text-center">{item.weight}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {monthlyWeightEntries.length === 0 && (
        <p className="text-center pt-5 text-slate-500 text-sm">За этот период нет данных</p>
      )}

      <WeightChart entries={monthlyWeightEntries} />
    </div>
  );
};
