export default function FolderCard({ folder, onOpen, onDelete }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition cursor-pointer group">
      <div onClick={onOpen} className="text-center">
        <div className="text-4xl mb-2">📁</div>
        <p className="text-sm font-medium text-gray-700 truncate">{folder.name}</p>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        className="mt-3 w-full text-xs text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition"
      >
        Delete
      </button>
    </div>
  );
}