import React, { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { productSearch } from "../store/mealsSlice";
import { useAppDispatch } from "../store";

type SearchInputProps = {
  setisSearching: Dispatch<SetStateAction<boolean>>;
};

export const SearchInput = ({ setisSearching }: SearchInputProps) => {
  const [inputValue, setInputValue] = useState("");
  const dispatch = useAppDispatch();
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    const trimmed = inputValue.trim();
    if (!trimmed) {
      setisSearching(false);
      dispatch(productSearch(""));
      return;
    }

    setisSearching(true);
    dispatch(productSearch(trimmed));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value; // Берём актуальное значение напрямую из события!
    setInputValue(value);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Если поле очистили — сразу выключаем режим поиска и сбрасываем стейт
    if (!value.trim()) {
      setisSearching(false);
      dispatch(productSearch(""));
      return;
    }

    searchTimeoutRef.current = setTimeout(() => {
      setisSearching(true);
      dispatch(productSearch(value));
      searchTimeoutRef.current = null;
    }, 300);
  };

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, []);

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto px-2 pb-2">
      <div className="relative w-full group">
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder="Поиск продуктов..."
          className="w-full bg-slate-50 dark:bg-[#404040] dark:text-white border border-slate-200 rounded-2xl pl-4 pr-12 py-2.5 text-sm font-medium text-slate-800 outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-[#727272] transition-all shadow-sm group-hover:border-slate-300"
        />

        <button
          type="submit"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all active:scale-95 shadow-sm flex items-center justify-center"
          title="Найти"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.604 10.604Z"
            />
          </svg>
        </button>
      </div>
    </form>
  );
};
