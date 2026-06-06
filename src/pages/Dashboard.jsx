import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import FileCard from "../components/FileCard";
import FolderCard from "../components/FolderCard";
import UploadModal from "../components/UploadModal";

export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [currentFolder, setCurrentFolder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shareMsg, setShareMsg] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [order, setOrder] = useState("desc");
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (currentFolder) params.append("folder_id", currentFolder);
      if (search) params.append("search", search);
      params.append("sort_by", sortBy);
      params.append("order", order);

      const [filesRes, foldersRes, profileRes] = await Promise.all([
        API.get(`/files/?${params.toString()}`),
        API.get("/folders/"),
        API.get("/auth/me"),
      ]);
      setFiles(filesRes.data);
      setFolders(foldersRes.data);
      updateUser(profileRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentFolder, search, sortBy, order]);

  useEffect(() => {
    const delay = setTimeout(() => fetchData(), 300);
    return () => clearTimeout(delay);
  }, [fetchData]);

  const handleCreateFolder = async () => {
    if (!folderName.trim()) return;
    try {
      const payload = { name: folderName };
      if (currentFolder) payload.parent_folder_id = currentFolder;
      await API.post("/folders/", payload);
      setFolderName("");
      setShowNewFolder(false);
      showToast("Folder created!");
      fetchData();
    } catch (err) {
      showToast("Failed to create folder", "error");
    }
  };

  const handleDeleteFile = async (fileId) => {
    if (!confirm("Delete this file?")) return;
    try {
      await API.delete(`/files/${fileId}`);
      showToast("File deleted!");
      fetchData();
    } catch (err) {
      showToast("Failed to delete file", "error");
    }
  };

  const handleDeleteFolder = async (folderId) => {
    if (!confirm("Delete this folder and all its contents?")) return;
    try {
      await API.delete(`/folders/${folderId}`);
      showToast("Folder deleted!");
      fetchData();
    } catch (err) {
      showToast("Failed to delete folder", "error");
    }
  };

  const handleShare = async (fileId) => {
    try {
      const res = await API.post(`/share/${fileId}`);
      navigator.clipboard.writeText(res.data.share_link);
      showToast("Share link copied to clipboard!");
    } catch (err) {
      showToast("Failed to generate share link", "error");
    }
  };

  const handleRename = async (fileId, newName) => {
    try {
      await API.patch(`/files/${fileId}/rename`, { filename: newName });
      showToast("File renamed!");
      fetchData();
    } catch (err) {
      showToast("Failed to rename file", "error");
    }
  };

  const handleMove = async (fileId, targetFolderId) => {
    try {
      await API.patch(`/files/${fileId}/move`, { folder_id: targetFolderId });
      showToast("File moved!");
      fetchData();
    } catch (err) {
      showToast("Failed to move file", "error");
    }
  };
  const handleTogglePublic = async (fileId) => {
  try {
    const res = await API.patch(`/public/toggle/${fileId}`);
    showToast(res.data.message);
    fetchData();
  } catch (err) {
    showToast("Failed to update visibility", "error");
  }
};

  const formatStorage = (bytes) => {
    if (!bytes || bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const MAX_STORAGE = 25 * 1024 * 1024 * 1024;
  const storagePercent = Math.min(((user?.storage_used || 0) / MAX_STORAGE) * 100, 100);
  const currentFolderObj = folders.find((f) => f.id === currentFolder);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Toast */}
        {toast && (
          <div className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium transition-all ${
            toast.type === "error" ? "bg-red-500 text-white" : "bg-green-500 text-white"
          }`}>
            {toast.type === "error" ? "❌" : "✅"} {toast.message}
          </div>
        )}

        {/* Storage Bar */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span className="font-medium">☁️ Storage Used</span>
            <span>{formatStorage(user?.storage_used)} / 25 GB</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2.5">
            <div
              className="bg-indigo-500 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${storagePercent}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">{storagePercent.toFixed(2)}% used</p>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {currentFolder ? `📁 ${currentFolderObj?.name}` : "My Files"}
            </h2>
            <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.name}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {currentFolder && (
              <button
                onClick={() => setCurrentFolder(null)}
                className="px-4 py-2 text-sm bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition"
              >
                ← Back
              </button>
            )}
            <button
              onClick={() => setShowNewFolder(true)}
              className="px-4 py-2 text-sm bg-white border border-gray-300 hover:bg-gray-50 rounded-lg font-medium transition"
            >
              + New Folder
            </button>
            <button
              onClick={() => setShowUpload(true)}
              className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition"
            >
              ↑ Upload File
            </button>
          </div>
        </div>

        {/* Search & Sort Bar */}
        <div className="bg-white border border-gray-200 rounded-xl p-3 mb-6 flex flex-col sm:flex-row gap-3 shadow-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍 Search files..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="created_at">Sort by Date</option>
            <option value="filename">Sort by Name</option>
            <option value="file_size">Sort by Size</option>
          </select>
          <select
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>

        {/* New Folder Input */}
        {showNewFolder && (
          <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 flex gap-3 items-center shadow-sm">
            <input
              type="text"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="Folder name..."
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
              autoFocus
            />
            <button
              onClick={handleCreateFolder}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition"
            >
              Create
            </button>
            <button
              onClick={() => { setShowNewFolder(false); setFolderName(""); }}
              className="text-gray-400 hover:text-gray-600 text-sm px-2"
            >
              Cancel
            </button>
          </div>
        )}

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
        ) : (
          <>
            {/* Folders */}
            {!currentFolder && folders.length > 0 && (
              <div className="mb-8">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Folders ({folders.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {folders.map((folder) => (
                    <FolderCard
                      key={folder.id}
                      folder={folder}
                      onOpen={() => setCurrentFolder(folder.id)}
                      onDelete={() => handleDeleteFolder(folder.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Files */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Files ({files.length})
              </h3>
              {files.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                  <div className="text-5xl mb-3">📂</div>
                  <p>{search ? `No files matching "${search}"` : "No files here yet. Upload your first file!"}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {files.map((file) => (
                    <FileCard
                      key={file.id}
                      file={file}
                      folders={folders}
                      onDelete={() => handleDeleteFile(file.id)}
                      onShare={() => handleShare(file.id)}
                      onRename={(newName) => handleRename(file.id, newName)}
                      onMove={(folderId) => handleMove(file.id, folderId)}
                      onTogglePublic={() => handleTogglePublic(file.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onSuccess={() => { setShowUpload(false); fetchData(); }}
          currentFolder={currentFolder}
        />
      )}
    </div>
  );
}