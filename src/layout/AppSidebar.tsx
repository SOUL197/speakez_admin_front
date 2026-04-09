import type React from "react";
import { Link, useLocation } from "react-router";
import { PieChartIcon, TableIcon, DocsIcon } from "../icons";
import { useSidebar } from "../context/SidebarContext";

type MenuItem = {
  name: string;
  path: string;
  icon: React.ReactNode;
};

const menuItems: MenuItem[] = [
  { name: "Members", path: "/members", icon: <TableIcon /> },
  { name: "FDS Dashboard", path: "/fraud", icon: <PieChartIcon /> },
  { name: "Notice", path: "/notice", icon: <DocsIcon /> },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();

  function isActive(path: string) {
    if (path === "/notice") {
      return location.pathname.startsWith("/notice");
    }
    return location.pathname === path;
  }

  const expanded = isExpanded || isHovered || isMobileOpen;

  return (
    <aside
      className={`fixed top-0 left-0 z-50 mt-16 flex h-screen flex-col border-r border-gray-200 bg-white px-5 text-gray-900 transition-all duration-300 ease-in-out dark:border-gray-800 dark:bg-gray-900
        ${expanded ? "w-[290px]" : "w-[90px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:mt-0 lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={`flex py-8 ${expanded ? "justify-start" : "justify-center"}`}>
        <Link to="/members" className="flex items-center gap-3">
          <img
            src="/images/logo/speakez-rb.png"
            alt="SpeakEZ Admin"
            className={expanded ? "h-10 w-auto" : "h-8 w-8"}
          />
          {expanded && (
            <span className="text-sm font-semibold text-gray-800 dark:text-white/90">SpeakEZ Admin</span>
          )}
        </Link>
      </div>

      <nav className="mt-2">
        <ul className="flex flex-col gap-4">
          {menuItems.map((menu) => (
            <li key={menu.path}>
              <Link
                to={menu.path}
                className={`menu-item group ${
                  isActive(menu.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
              >
                <span
                  className={`menu-item-icon-size ${
                    isActive(menu.path) ? "menu-item-icon-active" : "menu-item-icon-inactive"
                  }`}
                >
                  {menu.icon}
                </span>
                {expanded && <span className="menu-item-text">{menu.name}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default AppSidebar;
