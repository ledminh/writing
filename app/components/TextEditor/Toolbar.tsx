import type { LucideIcon } from "lucide-react";

export type ToolbarButton = {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
};

type ToolbarProps = {
  buttons: ToolbarButton[];
  hasTrailingAction?: boolean;
};

export default function Toolbar({
  buttons,
  hasTrailingAction = false,
}: ToolbarProps) {
  return (
    <div
      className={`flex flex-wrap items-center gap-3 border-b border-granite/22 bg-[rgb(242_236_238_/_0.58)] px-6 py-4 sm:px-7 sm:py-5 ${hasTrailingAction ? "pr-24 sm:pr-32" : ""}`}
    >
      {buttons.map(({ icon: Icon, label, onClick }) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          title={label}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onClick}
          className="group inline-flex h-14 w-14 items-center justify-center rounded-[1.15rem] border border-granite/12 bg-[rgb(255_255_255_/_0.38)] text-granite transition duration-200 hover:-translate-y-0.5 hover:border-granite/26 hover:bg-lavender/40 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-granite/25"
        >
          <Icon
            className="h-6 w-6 transition group-hover:scale-110"
            strokeWidth={2.2}
          />
        </button>
      ))}
    </div>
  );
}
