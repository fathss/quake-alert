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
        `flex items-center gap-3 p-3 rounded-xl text-sm font-medium transition-colors ${
          isActive
            ? "bg-primary text-white"
            : "text-gray-600 hover:bg-gray-100 hover:text-navy"
        }`
      }
    >
      <Icon size={20} />
      {!collapsed && <span>{label}</span>}
    </NavLink>
  );
}
