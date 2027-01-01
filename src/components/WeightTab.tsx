import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import { addWeight, deleteWeight } from "../store/weightSlice";
import { format, parse } from "date-fns";
import { ru } from "date-fns/locale";
import { ExpandIcon } from "../icons/ExpandIcon";
import { routes } from "../pages/router";
import { useNavigate } from "react-router-dom";
import { TrashIcon } from "../icons/TrashIcon";

export const WeightTab = () => {
  const [weight, setWeight] = useState<string>("");
  const [error, setError] = useState<string>("");

  const { selectedDate } = useAppSelector((state) => state.meal);
  const { weightData } = useAppSelector((state) => state.weight);
  const dispatch = useAppDispatch();

  const dateStr = format(selectedDate, "dd.MM.yy");
  const navigate = useNavigate();

  const handleFullInfoWeight = () => {
    navigate(routes.weight);
  };

  const handleDeleteWeight = () => {
    dispatch(deleteWeight());
  };

  const handleAddWeight = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const regExp = /^\d+([,.]\d{1,2})?$/;
    if (regExp.test(weight)) {
      setError("");
      dispatch(
        addWeight({
          date: dateStr,
          weight: Number(weight.replace(",", ".")),
        })
      );
      setWeight("");
    } else {
      setError("Введены неправильные данные");
    }
  };

  const handleInputChange = (value: string) => {
    setWeight(value);
    if (!value) {
      setError("");
    }
  };

  return (
    <div className="px-2">
      <div className="grid gap-3 pb-[20px]">
        <h2 className="px-2">Добавить вес</h2>

        <div>
          <div className="flex justify-end pb-1">
            <button className="cursor-pointer" onClick={handleFullInfoWeight}>
              <ExpandIcon />
            </button>
          </div>
          <tr className="flex justify-center border border-[#444] bg-slate-100 border-slate-200 text-[11px] font-bold uppercase text-slate-600">
            <th className="w-full dark:bg-[#555] border-r dark:text-white py-3 px-3 border-slate-200">Дата</th>
            <th className="w-full dark:bg-[#555] dark:text-white py-3 px-2 border-slate-200 text-center">Вес (кг)</th>
          </tr>
          {Object.entries(weightData)
            .slice(-3)
            .map(([date, weight], index, array) => {
              const parsedDate = parse(date, "d.MM.yy", new Date());
              const isLastItem = index === array.length - 1;

              return (
                <tr
                  key={date}
                  className="group flex justify-center border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600 hover:bg-slate-50 dark:hover:bg-[#bebebe]"
                >
                  <td className="w-full py-3 px-3 border-l border-r border-slate-200 text-center">
                    {format(parsedDate, "d MMMM", { locale: ru })}
                  </td>
                  <td className="w-full py-3 px-2 border-r border-slate-200 text-center">{weight}</td>

                  {isLastItem && (
                    <td className="w-0 overflow-hidden opacity-0 group-hover:w-10 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDeleteWeight()}
                        aria-label="Удалить последнюю запись"
                        className="text-slate-400 hover:text-red-500 p-1"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
        </div>

        <form onSubmit={handleAddWeight}>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Вес (кг)</label>
            <input
              value={weight}
              onChange={(e) => handleInputChange(e.target.value)}
              type="text"
              inputMode="decimal"
              placeholder="Вес"
              className={`w-full bg-slate-50 dark:bg-[#444] border rounded-xl px-3 py-2 outline-none focus:border-indigo-500 ${
                error && "text-[red]"
              } transition-all text-sm font-medium `}
            />
            {error && <p className="text-center text-[red]">{error}</p>}
          </div>
          <button
            type="submit"
            className="w-full mt-[10px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md active:scale-[0.99] transition-all text-sm disabled:opacity-50"
          >
            Добавить вес
          </button>
        </form>
      </div>
    </div>
  );
};
