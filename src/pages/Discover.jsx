import { useState, useEffect, useCallback } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import PublicFileCard from "../components/PublicFileCard";

export default function Discover() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [fileType, setFileType] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchFeed = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (fileType) params.append("file_type", fileType);
      const res = await API.get(`/public/feed?${params.toString()}`);
      setFiles(res.data);
    } catch (err) {
      console.error("Feed error:", err);
      showToast("Failed to load feed", "error");
    } finally {
      setLoading(false);
    }
  }, [search, fileType]);

  useEffect(() => {
    const delay = setTimeout(() => fetchFeed(), 300);
    return () => clearTimeout(delay);
  }, [fetchFeed]);

  const handleBookmark = async (fileId) => {
    try {
      const res = await API.post(`/public/bookmark/${fileId}`);
      showToast(res.data.message);
      fetchFeed();
    } catch (err) {
      showToast("Failed to bookmark", "error");
    }
  };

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

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">🌍 Discover</h2>
          <p className="text-gray-500 text-sm mt-1">
            Browse public files shared by all CloudVault users
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-200 rounded-xl p-3 mb-6 flex flex-col sm:flex-row gap-3 shadow-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍 Search public files..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <select
            value={fileType}
            onChange={(e) => setFileType(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">All Types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="document">Documents</option>
          </select>
          <button
            onClick={fetchFeed}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-xl overflow-hidden animate-pulse">
                <div className="h-32 bg-gray-100" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-gray-100 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : files.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-3">🌐</div>
            <p>No public files found. Be the first to share!</p>
            <p className="text-xs mt-2">Go to My Files → hover a file → ⋮ → Make Public</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-4">{files.length} public file{files.length !== 1 ? "s" : ""} found</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {files.map((file) => (
                <PublicFileCard
                  key={file.id}
                  file={file}
                  onBookmark={() => handleBookmark(file.id)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}