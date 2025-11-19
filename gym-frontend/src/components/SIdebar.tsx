import {
  BanknoteArrowDown,
  BicepsFlexed,
  ChevronFirst,
  ChevronLast,
  HandCoins,
  LayoutDashboard,
  MoreVertical,
  UserRound,
  Wallet,
} from "lucide-react";
import logo from "../pages/assets/logo-design-removebg-preview.png";
import { SidebarProps } from "../interfaces/composant";
import { SidebarItems } from "../interfaces/composant";
import { Link, useLocation } from "react-router-dom";
import { createContext, useContext, useState } from "react";
import { SidebarContextType } from "../interfaces/composant";
import { useAuth } from "../context/AuthContext";

export const SidebarContext = createContext<SidebarContextType>({
  expended: true,
});

export default function Sidebar({ children }: SidebarProps) {
  const location = useLocation();
  const [expended, setExpended] = useState(true);
  const { user } = useAuth();

  return (
    <aside className="h-screen">
      <nav
        className={`h-full flex flex-col  bg-white border-r shadow-sm ${
          expended ? "w-72" : "w-16"
        }`}
      >
        {/* Header */}
        <div
          className={`pr-4 pb-2 justify-between flex items-center bg-red-300 ${
            expended ? "pr-4" : "px-3"
          }`}
        >
          <img
            src={logo}
            className={` overflow-hidden transition-all ${
              expended ? "w-24" : "w-0"
            }`}
            alt=""
          />
          <button
            onClick={() => setExpended((curr) => !curr)}
            className="p-1.5 rounded-lg bg-gray-50 hover:bg-gray-100"
          >
            {expended ? <ChevronFirst /> : <ChevronLast />}
          </button>
        </div>
        {/* Navigation */}
        <SidebarContext.Provider value={{ expended }}>
          <ul className="flex-1 mt-2 space-y-1 px-3">
            <Link to="/membres">
              <SidebarItem
                icon={UserRound}
                text="Membre"
                active={location.pathname === "/membres"}
                alert
              />
            </Link>
            <Link to="/">
              <SidebarItem
                icon={LayoutDashboard}
                text="Dashboard"
                active={location.pathname === "/"}
              />
            </Link>
            <Link to="/abonnements">
              <SidebarItem
                icon={BicepsFlexed}
                text="Abonnement"
                active={location.pathname === "/abonnements"}
              />
            </Link>
            <Link to="/depenses">
              <SidebarItem
                icon={BanknoteArrowDown}
                text="Dépense"
                active={location.pathname === "/depenses"}
              />
            </Link>
            <Link to="/revenus">
              <SidebarItem
                icon={Wallet}
                text="Revenu"
                active={location.pathname === "/revenus"}
              />
            </Link>
            <Link to="/cotisations">
              <SidebarItem
                icon={HandCoins}
                text="Cotisation"
                active={location.pathname === "/cotisations"}
              />
            </Link>
          </ul>
        </SidebarContext.Provider>
        {/* Footer */}
        <div className="border-t flex p-3">
          <img src={logo} className="w-10 h-10 rounded-md" alt="" />
          <div
            className={`
              flex justify-between items-center
              overflow-hidden transition-all duration-300
              ${expended ? "w-full ml-3 opacity-100" : "w-0 opacity-0 ml-0"}`}
          >
            <div className="leading-4">
              <h4 className="font-semibold">
                {user?.prenom} {user?.nom}
              </h4>
              <span className="text-xs text-gray-600">{user?.email}</span>
            </div>
            <MoreVertical size={20} />
          </div>
        </div>
      </nav>
    </aside>
  );
}

export function SidebarItem({ icon: Icon, text, active, alert }: SidebarItems) {
  const { expended } = useContext(SidebarContext);
  return (
    <li
      className={`
      relative flex gap-3 items-center px-4 py-3 text-sm font-medium cursor-pointer
      rounded-md transition-colors group 
      ${active ? "bg-red-200 text-red-800" : "text-gray-700 hover:bg-red-300"}
      `}
    >
      <Icon size={20} className="flex-shrink-0" />
      <span
        className={`overflow-hidden transition-all duration-300 ${
          expended ? "w-52 ml-3" : "w-0"
        }`}
      >
        {text}
      </span>
      {alert && (
        <span
          className={`absolute right-2 w-2 h-2 bg-red-400 rounded-full ${
            expended ? "" : "top-2"
          }`}
        ></span>
      )}
      {!expended && (
        <div
          className={`
      asolute left-full rounded-md px-2 py-1 ml-6
      bg-red-200 text-red-800
      invisible opacity-20 -translate-x-3 transition-all
      group-hover:visible group-hover:opacity-100 group-hover:translate-x-0
      `}
        >
          {text}
        </div>
      )}
    </li>
  );
}
