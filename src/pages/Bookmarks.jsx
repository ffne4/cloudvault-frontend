import { useState, useEffect } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import PublicFileCard from "../components/PublicFileCard";

export default function Bookmarks() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchBookmarks = async () => {
    setLoading(true);
    try {
      const res = await API.get("/public/bookmarks");
      setFiles(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookmarks(); }, []);

  const handleBookmark = async (fileId) => {
    try {
      const res = await API.post(`/public/bookmark/${fileId}`);
      showToast(res.data.message);
      fetchBookmarks();
    } catch (err) {
      showToast("Failed to remove bookmark", "error");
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
          <h2 className="text-2xl font-bold text-gray-800">🔖 My Bookmarks</h2>
          <p className="text-gray-500 text-sm mt-1">Files you've saved from the public feed</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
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
            <div className="text-5xl mb-3">🔖</div>
            <p>No bookmarks yet. Discover and save public files!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {files.map((file) => (
              <PublicFileCard
                key={file.id}
                file={file}
                onBookmark={() => handleBookmark(file.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}