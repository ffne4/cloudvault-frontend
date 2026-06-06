import { useNavigate } from "react-router-dom";

const getFileIcon = (type) => {
  if (!type) return "📄";
  if (type.startsWith("image/")) return "🖼️";
  if (type.startsWith("video/")) return "🎬";
  if (type.startsWith("audio/")) return "🎵";
  if (type.includes("pdf")) return "📕";
  if (type.includes("word")) return "📝";
  if (type.includes("sheet") || type.includes("excel")) return "📊";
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

export default function PublicFileCard({ file, onBookmark }) {
  const navigate = useNavigate();
  const isImage = file.type?.startsWith("image/");

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition">
      {/* Preview */}
      <div className="h-32 bg-gray-50 flex items-center justify-center overflow-hidden">
        {isImage ? (
          <img src={file.url} alt={file.filename} className="h-full w-full object-cover" />
        ) : (
          <span className="text-5xl">{getFileIcon(file.type)}</span>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-sm font-medium text-gray-800 truncate">{file.filename}</p>
        <p className="text-xs text-gray-400 mt-0.5">{formatSize(file.size)}</p>

        {/* Owner */}
        <button
          onClick={() => navigate(`/user/${file.owner.id}`)}
          className="text-xs text-indigo-500 hover:underline mt-1 block"
        >
          👤 {file.owner.name}
        </button>

        {/* Actions */}
        <div className="flex gap-2 mt-3">
          <a
            href={file.url}
            target="_blank"
            rel="noreferrer"
            className="flex-1 text-center text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-medium py-1.5 rounded-lg transition"
          >
            View
          </a>
          <button
            onClick={onBookmark}
            className={`flex-1 text-xs font-medium py-1.5 rounded-lg transition ${
              file.bookmarked
                ? "bg-yellow-100 text-yellow-600 hover:bg-yellow-200"
                : "bg-gray-50 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {file.bookmarked ? "🔖 Saved" : "🔖 Save"}
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2 text-center">{file.bookmark_count} saves</p>
      </div>
    </div>
  );
}