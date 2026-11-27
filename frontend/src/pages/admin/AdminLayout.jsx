import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Watch, Tags, Package, Users, MessageSquare, Mail } from "lucide-react";

const LINKS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Watch },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/orders", label: "Orders", icon: Package },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/reviews", label: "Reviews", icon: MessageSquare },
  { to: "/admin/messages", label: "Messages", icon: Mail },
];

export default function AdminLayout() {
  const cls = ({ isActive }) =>
    `flex shrink-0 items-center gap-2 px-4 py-3 text-sm transition ${isActive ? "bg-gold text-ink font-semibold" : "text-gray-300 hover:bg-smoke"}`;

  return (
    <div className="lg:flex">
      <aside className="bg-charcoal lg:min-h-[calc(100vh-6rem)] lg:w-56 lg:shrink-0">
        <p className="hidden px-4 py-5 font-serif text-lg text-gold lg:block">Admin</p>
        <nav className="flex overflow-x-auto lg:flex-col">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={cls}>
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1 p-4 sm:p-8">
        <Outlet />
      </div>
    </div>
  );
}
