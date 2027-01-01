import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import { setDailyGoals } from "../store/mealsSlice";
import { MacroGoalRow } from "../components/MacroGoalRow";
import { BackButton } from "../components/BackButton";
import { Link, useNavigate } from "react-router-dom";
import { routes } from "../pages/router";
import { toggleTheme } from "../store/themeSlice";

export const SettingPage = () => {
  const { dailyGoals } = useAppSelector((state) => state.meal);
  const { isDark } = useAppSelector((state) => state.theme);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [protein, setProtein] = useState<boolean>(dailyGoals.proteins > 0 || false);
  const [fat, setFat] = useState<boolean>(dailyGoals.fats > 0 || false);
  const [carbs, setCarbs] = useState<boolean>(dailyGoals.carbs > 0 || false);
  const [calorie, setСalorie] = useState<boolean>(dailyGoals.calories > 0 || false);

  const handleBackClick = () => {
    navigate(routes.main);
  };

  const changeProtein = (value: number) => {
    dispatch(setDailyGoals({ ...dailyGoals, proteins: value }));
  };

  const changeFat = (value: number) => {
    dispatch(setDailyGoals({ ...dailyGoals, fats: value }));
  };

  const changeCarb = (value: number) => {
    dispatch(setDailyGoals({ ...dailyGoals, carbs: value }));
  };

  const changeCals = (value: number) => {
    dispatch(setDailyGoals({ ...dailyGoals, calories: value }));
  };

  return (
    <div className="px-4">
      <BackButton onClick={handleBackClick} />

      <div className="p-2 flex flex-col gap-2">
        <h2>Настройки</h2>
        <div>
          <h2>Дневная норма нутриентов</h2>
          <MacroGoalRow
            unit="гр"
            isChecked={protein}
            onChangeCheckbox={() => setProtein(!protein)}
            value={dailyGoals.proteins}
            onChange={changeProtein}
          >
            Белки
          </MacroGoalRow>
          <MacroGoalRow
            unit="гр"
            isChecked={fat}
            onChange={changeFat}
            value={dailyGoals.fats}
            onChangeCheckbox={() => setFat(!fat)}
          >
            Жиры
          </MacroGoalRow>
          <MacroGoalRow
            unit="гр"
            isChecked={carbs}
            onChange={changeCarb}
            value={dailyGoals.carbs}
            onChangeCheckbox={() => setCarbs(!carbs)}
          >
            Углеводы
          </MacroGoalRow>
          <MacroGoalRow
            unit="Ккал"
            isChecked={calorie}
            value={dailyGoals.calories}
            onChange={changeCals}
            onChangeCheckbox={() => setСalorie(!calorie)}
          >
            Калории
          </MacroGoalRow>
        </div>
        <div>
          <h2>Внешний вид</h2>
          <div className="flex gap-2 items-center py-[4px]">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                onChange={() => dispatch(toggleTheme())}
                checked={isDark}
                type="checkbox"
                className="w-4 h-4 rounded-sm accent-indigo-600 scale-110 origin-center"
              />
              <span>Темная тема</span>
            </label>
          </div>
        </div>
      </div>
      <Link className="inline-block text-[#0600ff] underline active:text-[#0400b3] active:scale-95" to="database">
        Настроить базу данных
      </Link>
    </div>
  );
};
