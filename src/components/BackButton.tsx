import { ChevronLeftIcon } from "../icons/ChevronLeftIcon";

type BackButtonProp = {
  onClick: () => void;
};

export const BackButton = ({ onClick }: BackButtonProp) => {
  return (
    <div className="mx-auto pt-4">
      <button
        onClick={onClick}
        className="p-1 -ml-2 text-slate-600 dark:text-white hover:text-indigo-600 transition-colors flex items-center gap-1 group"
      >
        <div className="transform group-hover:-translate-x-0.5 transition-transform">
          <ChevronLeftIcon />
        </div>
        <span className="font-semibold text-sm">Назад</span>
      </button>
    </div>
  );
};
