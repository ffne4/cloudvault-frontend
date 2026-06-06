import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Redirect non-admins
  useEffect(() => {
    if (user && user.role !== "admin") {
      navigate("/dashboard");
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const res = await API.get("/admin/stats");
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await API.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchFiles = async () => {
    try {
      const res = await API.get("/admin/files");
      setFiles(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      await Promise.all([fetchStats(), fetchUsers(), fetchFiles()]);
      setLoading(false);
    };
    loadAll();
  }, []);

  const handleDeleteUser = async (userId, userName) => {
    if (!confirm(`Delete user "${userName}" and all their files?`)) return;
    try {
      await API.delete(`/admin/users/${userId}`);
      showToast(`User ${userName} deleted`);
      fetchUsers();
      fetchStats();
    } catch (err) {
      showToast(err.response?.data?.detail || "Failed to delete user", "error");
    }
  };

  const handleDeleteFile = async (fileId, filename) => {
    if (!confirm(`Delete file "${filename}"?`)) return;
    try {
      await API.delete(`/admin/files/${fileId}`);
      showToast("File deleted");
      fetchFiles();
      fetchStats();
    } catch (err) {
      showToast("Failed to delete file", "error");
    }
  };

  const handleToggleRole = async (userId, userName) => {
    try {
      const res = await API.patch(`/admin/users/${userId}/role`);
      showToast(res.data.message);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.detail || "Failed to update role", "error");
    }
  };

  const formatStorage = (bytes) => {
    if (!bytes || bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const tabs = [
    { id: "stats", label: "📊 System Stats" },
    { id: "users", label: "👥 Users" },
    { id: "files", label: "📁 All Files" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">

        {toast && (
          <div className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium ${
            toast.type === "error" ? "bg-red-500 text-white" : "bg-green-500 text-white"
          }`}>
            {toast.type === "error" ? "❌" : "✅"} {toast.message}
          </div>
        )}

        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">👑 Admin Panel</h2>
          <p className="text-gray-500 text-sm mt-1">Manage users, files and system settings</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-4xl mb-3">⏳</div>
            <p>Loading admin data...</p>
          </div>
        ) : (
          <>
            {/* Stats Tab */}
            {activeTab === "stats" && stats && (
              <div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                  {[
                    { label: "Total Users", value: stats.total_users, icon: "👥", color: "bg-blue-50 text-blue-600" },
                    { label: "Total Files", value: stats.total_files, icon: "📄", color: "bg-indigo-50 text-indigo-600" },
                    { label: "Total Folders", value: stats.total_folders, icon: "📁", color: "bg-yellow-50 text-yellow-600" },
                    { label: "Public Files", value: stats.total_public_files, icon: "🌍", color: "bg-green-50 text-green-600" },
                    { label: "Share Links", value: stats.total_shared_links, icon: "🔗", color: "bg-purple-50 text-purple-600" },
                    { label: "Bookmarks", value: stats.total_bookmarks, icon: "🔖", color: "bg-pink-50 text-pink-600" },
                    { label: "Storage Used", value: formatStorage(stats.total_storage_used), icon: "☁️", color: "bg-gray-50 text-gray-600" },
                  ].map((stat) => (
                    <div key={stat.label} className={`${stat.color} rounded-xl p-4 text-center border border-gray-100`}>
                      <div className="text-3xl mb-2">{stat.icon}</div>
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <div className="text-xs mt-1 opacity-75">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Quick summary */}
                <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                  <h3 className="font-semibold text-gray-800 mb-3">📈 System Summary</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Average files per user</span>
                      <span className="font-medium text-gray-800">
                        {stats.total_users > 0 ? (stats.total_files / stats.total_users).toFixed(1) : 0}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Public file ratio</span>
                      <span className="font-medium text-gray-800">
                        {stats.total_files > 0
                          ? `${((stats.total_public_files / stats.total_files) * 100).toFixed(1)}%`
                          : "0%"}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Average storage per user</span>
                      <span className="font-medium text-gray-800">
                        {stats.total_users > 0
                          ? formatStorage(stats.total_storage_used / stats.total_users)
                          : "0 B"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === "users" && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="font-semibold text-gray-800">All Users ({users.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3 text-left">User</th>
                        <th className="px-4 py-3 text-left">Role</th>
                        <th className="px-4 py-3 text-left">Files</th>
                        <th className="px-4 py-3 text-left">Storage</th>
                        <th className="px-4 py-3 text-left">Joined</th>
                        <th className="px-4 py-3 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-gray-50 transition">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600">
                                {u.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-800">{u.name}</p>
                                <p className="text-xs text-gray-400">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                              u.role === "admin"
                                ? "bg-purple-100 text-purple-600"
                                : "bg-gray-100 text-gray-600"
                            }`}>
                              {u.role === "admin" ? "👑 Admin" : "👤 User"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{u.file_count}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{formatStorage(u.storage_used)}</td>
                          <td className="px-4 py-3 text-sm text-gray-400">
                            {new Date(u.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleToggleRole(u.id, u.name)}
                                className="text-xs bg-purple-50 hover:bg-purple-100 text-purple-600 px-2 py-1 rounded-lg transition"
                              >
                                {u.role === "admin" ? "Remove Admin" : "Make Admin"}
                              </button>
                              {u.id !== user.id && (
                                <button
                                  onClick={() => handleDeleteUser(u.id, u.name)}
                                  className="text-xs bg-red-50 hover:bg-red-100 text-red-500 px-2 py-1 rounded-lg transition"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Files Tab */}
            {activeTab === "files" && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-100">
                  <h3 className="font-semibold text-gray-800">All Files ({files.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3 text-left">File</th>
                        <th className="px-4 py-3 text-left">Owner</th>
                        <th className="px-4 py-3 text-left">Size</th>
                        <th className="px-4 py-3 text-left">Visibility</th>
                        <th className="px-4 py-3 text-left">Uploaded</th>
                        <th className="px-4 py-3 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {files.map((f) => (
                        <tr key={f.id} className="hover:bg-gray-50 transition">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <a
                                href={f.cloudinary_url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-medium text-indigo-600 hover:underline truncate max-w-[180px]"
                              >
                                {f.filename}
                              </a>
                            </div>
                            <p className="text-xs text-gray-400">{f.file_type}</p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-sm text-gray-700">{f.owner.name}</p>
                            <p className="text-xs text-gray-400">{f.owner.email}</p>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {formatStorage(f.file_size)}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                              f.is_public
                                ? "bg-green-100 text-green-600"
                                : "bg-gray-100 text-gray-500"
                            }`}>
                              {f.is_public ? "🌍 Public" : "🔒 Private"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-400">
                            {new Date(f.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => handleDeleteFile(f.id, f.filename)}
                              className="text-xs bg-red-50 hover:bg-red-100 text-red-500 px-2 py-1 rounded-lg transition"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}