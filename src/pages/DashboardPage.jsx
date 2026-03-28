import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  ShieldCheck,
  UserX,
  ArrowRight,
  Activity,
  Star,
  Heart,
  Bell,
  UsersRound,
} from "lucide-react";
import { adminAPI, horoscopeAPI, notificationAPI, usersAPI } from "../api";
import { useAuth } from "../context/AuthContext";
import Badge from "../components/common/Badge";
import Spinner from "../components/common/Spinner";

function StatCard({ icon: Icon, label, value, sub, color, loading, to }) {
  const colors = {
    blue: {
      bg: "bg-accent-500/10",
      icon: "text-accent-400",
      border: "border-accent-500/20",
    },
    green: {
      bg: "bg-emerald-500/10",
      icon: "text-emerald-400",
      border: "border-emerald-500/20",
    },
    red: {
      bg: "bg-rose-500/10",
      icon: "text-rose-400",
      border: "border-rose-500/20",
    },
    amber: {
      bg: "bg-amber-500/10",
      icon: "text-amber-400",
      border: "border-amber-500/20",
    },
    purple: {
      bg: "bg-purple-500/10",
      icon: "text-purple-400",
      border: "border-purple-500/20",
    },
  };
  const c = colors[color] || colors.blue;
  const inner = (
    <div
      className={`glass-card p-5 border ${c.border} ${to ? "hover:border-opacity-60 transition-colors cursor-pointer" : ""}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center`}
        >
          <Icon size={20} className={c.icon} />
        </div>
        {to && <ArrowRight size={14} className="text-ink-600" />}
      </div>
      {loading ? (
        <div className="h-8 w-16 bg-ink-800 rounded animate-pulse" />
      ) : (
        <p className="text-2xl font-bold text-ink-100">{value ?? "—"}</p>
      )}
      <p className="text-sm font-medium text-ink-400 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-ink-600 mt-1">{sub}</p>}
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
}

function RoleBadge({ role }) {
  const map = { superadmin: "red", admin: "blue", editor: "amber" };
  return (
    <Badge variant={map[role] || "gray"} className="capitalize">
      {role}
    </Badge>
  );
}

export default function DashboardPage() {
  const { admin, isSuperAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentAdmins, setRecentAdmins] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const promises = [
          horoscopeAPI.getToday(),
          notificationAPI.getTypes(),
          usersAPI.getAll({ limit: 1 }),
        ];
        if (isSuperAdmin) {
          promises.push(adminAPI.listAdmins({ limit: 5 }));
          promises.push(adminAPI.listAdmins({ isActive: true, limit: 1 }));
          promises.push(adminAPI.listAdmins({ isActive: false, limit: 1 }));
        }
        const [horoRes, notifRes, usersRes, adminsRes, activeRes, inactiveRes] =
          await Promise.allSettled(promises);
        setStats({
          horoscopeCount: horoRes.value?.data?.total ?? 0,
          notifTypes: notifRes.value?.data?.data?.length ?? 0,
          totalUsers: usersRes.value?.data?.pagination?.total ?? 0,
          totalAdmins: adminsRes?.value?.data?.pagination?.total,
          activeAdmins: activeRes?.value?.data?.pagination?.total,
          inactiveAdmins: inactiveRes?.value?.data?.pagination?.total,
        });
        if (adminsRes?.value) {
          setRecentAdmins(adminsRes.value.data.data?.slice(0, 5) || []);
        }
      } catch {
        /* silently degrade */
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [isSuperAdmin]);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Welcome banner */}
      <div className="glass-card p-6 relative overflow-hidden">
        <div
          className="absolute right-0 top-0 w-64 h-full opacity-5 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at right, #5e84ff, transparent 70%)",
          }}
        />
        <div className="relative z-10">
          <p className="text-xs font-semibold text-accent-400 uppercase tracking-wider mb-1">
            {greeting}
          </p>
          <h2 className="text-xl font-bold text-ink-100 mb-1">
            {admin?.name} 👋
          </h2>
          <p className="text-sm text-ink-500">
            Logged in as{" "}
            <span className="text-ink-300 font-medium capitalize">
              {admin?.role}
            </span>
            . Last login:{" "}
            <span className="text-ink-300">
              {admin?.lastLoginAt
                ? new Date(admin.lastLoginAt).toLocaleString()
                : "First login!"}
            </span>
          </p>
        </div>
      </div>

      {/* App-wide stats */}
      <div>
        <p className="text-xs font-semibold text-ink-600 uppercase tracking-wider mb-3">
          App Overview
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={UsersRound}
            label="App Users"
            value={stats?.totalUsers}
            color="blue"
            loading={loading}
            to="/users"
          />
          <StatCard
            icon={Star}
            label="Horoscope Signs"
            value={`${stats?.horoscopeCount ?? "—"}/12`}
            color="amber"
            loading={loading}
            to="/horoscope"
          />
          <StatCard
            icon={Bell}
            label="Notification Types"
            value={stats?.notifTypes}
            color="green"
            loading={loading}
            to="/notifications"
          />
          <StatCard
            icon={Heart}
            label="Health Data"
            value="Rashi+Lagna"
            color="purple"
            loading={loading}
            to="/health-data"
            sub="Multi-language"
          />
        </div>
      </div>

      {/* Admin stats — superadmin only */}
      {isSuperAdmin && (
        <div>
          <p className="text-xs font-semibold text-ink-600 uppercase tracking-wider mb-3">
            Admin Accounts
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              icon={Users}
              label="Total Admins"
              value={stats?.totalAdmins}
              color="blue"
              loading={loading}
              to="/admins"
            />
            <StatCard
              icon={ShieldCheck}
              label="Active Admins"
              value={stats?.activeAdmins}
              color="green"
              loading={loading}
            />
            <StatCard
              icon={UserX}
              label="Inactive Admins"
              value={stats?.inactiveAdmins}
              color="red"
              loading={loading}
            />
          </div>
        </div>
      )}

      {/* Recent admins — superadmin only */}
      {isSuperAdmin && (
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-ink-800/60">
            <div>
              <h3 className="text-sm font-semibold text-ink-100">
                Recent Admin Accounts
              </h3>
              <p className="text-xs text-ink-500 mt-0.5">
                Latest registrations
              </p>
            </div>
            <Link
              to="/admins"
              className="btn-ghost text-xs text-accent-400 hover:text-accent-300"
            >
              View all <ArrowRight size={13} />
            </Link>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-ink-900/50">
                  <tr>
                    <th className="table-th">Name</th>
                    <th className="table-th">Email</th>
                    <th className="table-th">Role</th>
                    <th className="table-th">Status</th>
                    <th className="table-th">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAdmins.map((a) => (
                    <tr key={a.id} className="table-row">
                      <td className="table-td">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-500/50 to-accent-700/50 flex items-center justify-center text-xs font-bold text-accent-200 flex-shrink-0">
                            {a.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-ink-200">
                            {a.name}
                          </span>
                        </div>
                      </td>
                      <td className="table-td text-ink-400">{a.email}</td>
                      <td className="table-td">
                        <RoleBadge role={a.role} />
                      </td>
                      <td className="table-td">
                        <Badge variant={a.isActive ? "green" : "red"}>
                          {a.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="table-td text-ink-500 text-xs">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Permissions panel for non-superadmin */}
      {!isSuperAdmin && (
        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-ink-100 mb-4">
            Your Permissions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(admin?.permissions || {}).map(([key, value]) => (
              <div
                key={key}
                className={`flex items-center gap-3 p-3 rounded-xl border ${
                  value
                    ? "border-emerald-500/20 bg-emerald-500/5"
                    : "border-ink-700/50 bg-ink-800/30"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                    value
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-ink-700 text-ink-600"
                  }`}
                >
                  {value ? "✓" : "✗"}
                </div>
                <span
                  className={`text-sm ${value ? "text-ink-200" : "text-ink-500"}`}
                >
                  {key
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (s) => s.toUpperCase())}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
