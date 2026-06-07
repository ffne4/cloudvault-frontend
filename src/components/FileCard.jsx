import { useState, useEffect, useRef } from "react";

const getFileIcon = (type) => {
  if (!type) return "📄";
  if (type.startsWith("image/")) return "🖼️";
  if (type.startsWith("video/")) return "🎬";
  if (type.startsWith("audio/")) return "🎵";
  if (type.includes("pdf")) return "📕";
  if (type.includes("word")) return "📝";
  if (type.includes("sheet") || type.includes("excel")) return "📊";
  if (type.includes("powerpoint") || type.includes("presentation")) return "📊";
  if (type.includes("zip") || type.includes("rar")) return "🗜️";
  return "📄";
};

const formatSize = (bytes) => {
  if (!bytes) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

const getViewUrl = (url, type) => {
  if (!type) return url;
  // Images, videos, audio — open directly
  if (
    type.startsWith("image/") ||
    type.startsWith("video/") ||
    type.startsWith("audio/")
  ) {
    return url;
  }
  // PDFs, Word, Excel, PowerPoint — use Google Docs Viewer
  if (
    type.includes("pdf") ||
    type.includes("word") ||
    type.includes("document") ||
    type.includes("msword") ||
    type.includes("powerpoint") ||
    type.includes("presentation") ||
    type.includes("excel") ||
    type.includes("sheet") ||
    type.includes("officedocument")
  ) {
    return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}`;
  }
  // Everything else — open directly
  return url;
};

export default function FileCard({ file, folders = [], onDelete, onShare, onRename, onMove, onTogglePublic }) {
  const isImage = file.type?.startsWith("image/");
  const isVideo = file.type?.startsWith("video/");
  const isAudio = file.type?.startsWith("audio/");
  const [showMenu, setShowMenu] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState(file.filename);
  const [moving, setMoving] = useState(false);
  const btnRef = useRef(null);

  const MENU_HEIGHT = 320;
  const MENU_WIDTH = 176;

  const handleMenuOpen = () => {
    if (btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceRight = window.innerWidth - rect.right;

      const top = spaceBelow < MENU_HEIGHT
        ? rect.top + window.scrollY - MENU_HEIGHT - 4
        : rect.bottom + window.scrollY + 4;

      const left = spaceRight < MENU_WIDTH
        ? rect.right + window.scrollX - MENU_WIDTH
        : rect.left + window.scrollX;

      setMenuPos({ top, left });
    }
    setShowMenu((prev) => !prev);
  };

  const handleRename = () => {
    if (newName.trim() && newName !== file.filename) {
      onRename(newName.trim());
    }
    setRenaming(false);
    setShowMenu(false);
  };

  const handleView = () => {
    const viewUrl = getViewUrl(file.url, file.type);
    window.open(viewUrl, "_blank");
    setShowMenu(false);
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(file.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      // Fallback for CORS issues — open directly
      window.open(file.url, "_blank");
    }
    setShowMenu(false);
  };

  useEffect(() => {
    const close = () => setShowMenu(false);
    window.addEventListener("scroll", close);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("resize", close);
    };
  }, []);

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition relative group">

        {/* Preview */}
        <div className="h-32 bg-gray-50 flex items-center justify-center overflow-hidden">
          {isImage ? (
            <img
              src={file.url}
              alt={file.filename}
              className="h-full w-full object-cover"
            />
          ) : isVideo ? (
            <video
              src={file.url}
              className="h-full w-full object-cover"
              muted
              preload="metadata"
            />
          ) : isAudio ? (
            <div className="flex flex-col items-center gap-2">
              <span className="text-4xl">🎵</span>
              <audio controls className="w-full px-2" preload="metadata">
                <source src={file.url} type={file.type} />
              </audio>
            </div>
          ) : (
            <span className="text-5xl">{getFileIcon(file.type)}</span>
          )}
        </div>

        {/* Public badge */}
        {file.is_public && (
          <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
            🌍 Public
          </div>
        )}

        {/* 3-dot Menu Button */}
        <button
          ref={btnRef}
          onClick={handleMenuOpen}
          className="absolute top-2 right-2 bg-white rounded-full w-7 h-7 flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition text-gray-500 hover:text-gray-800 z-10"
        >
          ⋮
        </button>

        {/* Info */}
        <div className="p-3">
          {renaming ? (
            <div className="flex gap-1">
              <input
                className="flex-1 border border-indigo-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-400"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRename()}
                autoFocus
              />
              <button onClick={handleRename} className="text-xs bg-indigo-600 text-white px-2 rounded">✓</button>
              <button onClick={() => setRenaming(false)} className="text-xs text-gray-400 px-1">✕</button>
            </div>
          ) : (
            <p className="text-sm font-medium text-gray-800 truncate">{file.filename}</p>
          )}
          <p className="text-xs text-gray-400 mt-0.5">{formatSize(file.size)}</p>

          {moving && (
            <div className="mt-2">
              <select
                className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-400"
                defaultValue=""
                onChange={(e) => {
                  onMove(e.target.value ? parseInt(e.target.value) : null);
                  setMoving(false);
                }}
              >
                <option value="">Move to Root</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
              <button onClick={() => setMoving(false)} className="text-xs text-gray-400 mt-1">Cancel</button>
            </div>
          )}
        </div>
      </div>

      {/* Dropdown rendered at fixed position */}
      {showMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
          <div
            className="fixed z-50 bg-white border border-gray-200 rounded-xl shadow-xl py-1"
            style={{ top: menuPos.top, left: menuPos.left, width: MENU_WIDTH }}
          >
            <button
              onClick={handleView}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              👁️ View
            </button>
            <button
              onClick={handleDownload}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              ⬇️ Download
            </button>
            <button
              onClick={() => { setRenaming(true); setShowMenu(false); }}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              ✏️ Rename
            </button>
            <button
              onClick={() => { setMoving(true); setShowMenu(false); }}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              📁 Move
            </button>
            <button
              onClick={() => { onShare(); setShowMenu(false); }}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-green-600 hover:bg-green-50"
            >
              🔗 Share
            </button>
            <button
              onClick={() => { onTogglePublic(); setShowMenu(false); }}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-50"
            >
              {file.is_public ? "🔒 Make Private" : "🌍 Make Public"}
            </button>
            <div className="border-t border-gray-100 my-1" />
            <button
              onClick={() => { onDelete(); setShowMenu(false); }}
              className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50"
            >
              🗑️ Delete
            </button>
          </div>
        </>
      )}
    </>
  );
}