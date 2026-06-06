import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import PublicFileCard from "../components/PublicFileCard";

export default function UserProfile() {
  const { userId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/public/user/${userId}`);
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, [userId]);

  const handleBookmark = async (fileId) => {
    try {
      const res = await API.post(`/public/bookmark/${fileId}`);
      showToast(res.data.message);
      fetchProfile();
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

        {loading ? (
          <div className="text-center py-20 text-gray-400">⏳ Loading profile...</div>
        ) : !data ? (
          <div className="text-center py-20 text-gray-400">User not found</div>
        ) : (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 shadow-sm flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-2xl font-bold text-indigo-600">
                {data.user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">{data.user.name}</h2>
                <p className="text-gray-500 text-sm">{data.files.length} public files</p>
              </div>
            </div>

            {data.files.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <div className="text-5xl mb-3">📂</div>
                <p>This user has no public files yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {data.files.map((file) => (
                  <PublicFileCard
                    key={file.id}
                    file={file}
                    onBookmark={() => handleBookmark(file.id)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}