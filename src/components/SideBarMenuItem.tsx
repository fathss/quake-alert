import { NavLink } from "react-router-dom";
import type { LucideIcon } from "lucide-react";

type SideBarMenuItemProps = {
  to: string;
  label: string;
  icon: LucideIcon;
  collapsed: boolean;
  end?: boolean;
  ariaLabel?: string;
};

export default function SideBarMenuItem({
  to,
  label,
  icon: Icon,
  collapsed,
  end,
  ariaLabel,
}: SideBarMenuItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      aria-label={ariaLabel ?? label}
      className={({ isActive }) =>
        `flex w-full items-center justify-start rounded-xl p-3 text-sm font-medium transition-colors ${
          isActive
            ? "bg-primary text-white"
            : "text-gray-600 hover:bg-gray-100 hover:text-navy"
        }`
      }
    >
      <span
        className="flex h-5 w-5 shrink-0 items-center justify-center"
      >
        <Icon size={20} />
      </span>
      <span
        className={`overflow-hidden whitespace-nowrap transition-all duration-200 ${
          collapsed ? "max-w-0 opacity-0 ml-0" : "max-w-[180px] opacity-100 ml-3"
        }`}
      >
        {label}
      </span>
    </NavLink>
  );
}
