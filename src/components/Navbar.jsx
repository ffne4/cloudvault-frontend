import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navLinks = [
    { path: "/dashboard", label: "My Files", icon: "📁" },
    { path: "/discover", label: "Discover", icon: "🌍" },
    { path: "/bookmarks", label: "Bookmarks", icon: "🔖" },
    ...(user?.role === "admin" ? [{ path: "/admin", label: "Admin", icon: "👑" }] : []),
  ];

  return (
    <>
      {/* Desktop Navbar */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => navigate("/dashboard")}
            >
              <span className="text-2xl">☁️</span>
              <span className="text-xl font-bold text-indigo-600">CloudVault</span>
            </div>
            <div className="hidden sm:flex items-center gap-1">
              {navLinks.map((link) => (
                <button
                  key={link.path}
                  onClick={() => navigate(link.path)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    location.pathname === link.path
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {link.icon} {link.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/profile")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                location.pathname === "/profile"
                  ? "bg-indigo-50 text-indigo-600"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:block">{user?.name}</span>
            </button>
            <button
              onClick={handleLogout}
              className="text-sm bg-red-50 hover:bg-red-100 text-red-600 font-medium px-4 py-2 rounded-lg transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 shadow-lg">
        <div className="flex">
          {navLinks.map((link) => (
            <button
              key={link.path}
              onClick={() => navigate(link.path)}
              className={`flex-1 py-3 flex flex-col items-center gap-0.5 text-xs font-medium transition ${
                location.pathname === link.path
                  ? "text-indigo-600"
                  : "text-gray-400"
              }`}
            >
              <span className="text-lg">{link.icon}</span>
              <span>{link.label}</span>
              {location.pathname === link.path && (
                <div className="w-1 h-1 rounded-full bg-indigo-600 mt-0.5" />
              )}
            </button>
          ))}
          <button
            onClick={() => navigate("/profile")}
            className={`flex-1 py-3 flex flex-col items-center gap-0.5 text-xs font-medium transition ${
              location.pathname === "/profile"
                ? "text-indigo-600"
                : "text-gray-400"
            }`}
          >
            <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <span>Profile</span>
            {location.pathname === "/profile" && (
              <div className="w-1 h-1 rounded-full bg-indigo-600 mt-0.5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile bottom padding so content isn't hidden behind nav */}
      <div className="sm:hidden h-16" />
    </>
  );
}