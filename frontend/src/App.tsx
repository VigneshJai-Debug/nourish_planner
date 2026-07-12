import React from "react";
import {
  BrowserRouter as Router, Routes, Route, Link,
  Navigate, useNavigate,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Home }         from "./pages/Home";
import { Login }        from "./pages/Login";
import { Register }     from "./pages/Register";
import { RecipeDetails } from "./pages/RecipeDetails";
import { RecipeForm }   from "./pages/RecipeForm";
import { Favorites }    from "./pages/Favorites";
import { Profile }      from "./pages/Profile";
import { MealHistory }  from "./pages/MealHistory";
import { Dashboard }    from "./pages/Dashboard";
import { Analytics }    from "./pages/Analytics";
import {
  ChefHat, Heart, User, LogOut, Plus,
  History, LayoutDashboard, BarChart2,
} from "lucide-react";

const queryClient = new QueryClient();

// ─── Protected Route ──────────────────────────────────────────────────────────

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <p className="text-stone-400 text-sm">Loading session...</p>
      </div>
    );
  }

  if (!user) return <Navigate to={`/login`} replace />;
  return <>{children}</>;
};

// ─── Auth-gated nav link (always visible, redirects to login if no session) ──

interface AuthNavLinkProps {
  to:        string;
  children:  React.ReactNode;
  className?: string;
  title?:    string;
}

const AuthNavLink: React.FC<AuthNavLinkProps> = ({ to, children, className, title }) => {
  const { user } = useAuth();
  const navigate  = useNavigate();

  const handleClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      navigate(`/login`);
    }
  };

  return (
    <Link to={to} onClick={handleClick} className={className} title={title}>
      {children}
    </Link>
  );
};

// ─── Navigation Bar ───────────────────────────────────────────────────────────

const NavigationBar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate          = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navLinkClass = "text-sm font-medium text-stone-600 hover:text-amber-600 transition-colors flex items-center gap-1.5";

  return (
    <nav className="bg-white border-b border-stone-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16">
          {/* Left: logo + nav links */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="bg-amber-600 text-white p-1.5">
                <ChefHat size={18} />
              </div>
              <span className="font-extrabold text-stone-800 text-lg tracking-tight group-hover:text-amber-600 transition-colors">
                NourishPlanner
              </span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden sm:flex items-center gap-5">
              <Link to="/" className={navLinkClass}>Home</Link>

              <AuthNavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard size={14} /> Dashboard
              </AuthNavLink>

              <AuthNavLink to="/meal-history" className={navLinkClass}>
                <History size={14} /> History
              </AuthNavLink>

              <AuthNavLink to="/analytics" className={navLinkClass}>
                <BarChart2 size={14} /> Analytics
              </AuthNavLink>

              <AuthNavLink to="/favorites" className={navLinkClass}>
                <Heart size={14} /> Favorites
              </AuthNavLink>

              <AuthNavLink to="/profile" className={navLinkClass}>
                <User size={14} /> Profile
              </AuthNavLink>
            </div>
          </div>

          {/* Right: auth actions */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <AuthNavLink
                  to="/add-recipe"
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-amber-600 text-amber-600 hover:bg-amber-600 hover:text-white transition-all text-xs font-bold uppercase tracking-wider"
                >
                  <Plus size={14} /> Add Recipe
                </AuthNavLink>
                <div className="hidden md:flex flex-col text-right">
                  <span className="text-[10px] text-stone-400">Signed in as</span>
                  <span className="text-xs font-bold text-stone-700">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  title="Log Out"
                  className="p-2 border border-stone-200 text-stone-500 hover:text-red-600 hover:border-red-200 transition-colors"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-sm font-medium text-stone-600 hover:text-amber-600 transition-colors">
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile nav strip — always shown */}
        <div className="sm:hidden flex items-center gap-4 py-2 border-t border-stone-50 overflow-x-auto">
          <Link to="/" className="text-xs font-semibold text-stone-500 hover:text-amber-600 whitespace-nowrap">Home</Link>
          <AuthNavLink to="/dashboard"    className="text-xs font-semibold text-stone-500 hover:text-amber-600 whitespace-nowrap">Dashboard</AuthNavLink>
          <AuthNavLink to="/meal-history" className="text-xs font-semibold text-stone-500 hover:text-amber-600 whitespace-nowrap">History</AuthNavLink>
          <AuthNavLink to="/analytics"    className="text-xs font-semibold text-stone-500 hover:text-amber-600 whitespace-nowrap">Analytics</AuthNavLink>
          <AuthNavLink to="/favorites"    className="text-xs font-semibold text-stone-500 hover:text-amber-600 whitespace-nowrap">Favorites</AuthNavLink>
          <AuthNavLink to="/profile"      className="text-xs font-semibold text-stone-500 hover:text-amber-600 whitespace-nowrap">Profile</AuthNavLink>
        </div>
      </div>
    </nav>
  );
};

// ─── App Root ─────────────────────────────────────────────────────────────────

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <div className="min-h-screen bg-stone-50 flex flex-col">
            <NavigationBar />
            <main className="flex-grow">
              <Routes>
                <Route path="/"          element={<Home />} />
                <Route path="/login"     element={<Login />} />
                <Route path="/register"  element={<Register />} />
                <Route path="/recipes/:id" element={<RecipeDetails />} />

                {/* Protected */}
                <Route path="/dashboard"      element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/add-recipe"     element={<ProtectedRoute><RecipeForm /></ProtectedRoute>} />
                <Route path="/recipes/:id/edit" element={<ProtectedRoute><RecipeForm /></ProtectedRoute>} />
                <Route path="/favorites"      element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
                <Route path="/profile"        element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/meal-history"   element={<ProtectedRoute><MealHistory /></ProtectedRoute>} />
                <Route path="/analytics"      element={<ProtectedRoute><Analytics /></ProtectedRoute>} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
};
