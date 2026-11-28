import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DiscreteTabs from "./DiscreteTabs";
import { NavIcon } from "./AppIcons";

export const NAV_TABS = [
  { to: "/", key: "nav.home", activeColor: "text-teal" },
  { to: "/today", key: "nav.today", activeColor: "text-coral" },
  { to: "/journal", key: "nav.journal", activeColor: "text-teal" },
  { to: "/help", key: "nav.help", activeColor: "text-coral" },
];

export default function TabBar() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const currentTab =
    NAV_TABS.find((tab) => tab.to === location.pathname)?.to || "/";

  const discreteItems = NAV_TABS.map((tab) => ({
    id: tab.to,
    label: t(tab.key),
    activeColor: tab.activeColor,
    icon: <NavIcon id={tab.to} />,
  }));

  return (
    <nav
      aria-label="Main navigation"
      className="md:hidden fixed bottom-0 inset-x-0 bg-paper/95 backdrop-blur-md border-t border-rain/25 z-20 px-2 py-2"
    >
      <DiscreteTabs
        tabs={discreteItems}
        value={currentTab}
        onTabChange={(to) => navigate(to)}
        compact
      />
    </nav>
  );
}
