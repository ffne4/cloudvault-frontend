import { useNavigate } from "react-router-dom";

export default function Landing() {
  const navigate = useNavigate();

  const features = [
    { icon: "☁️", title: "Cloud Storage", desc: "Store all your files securely in the cloud with 25GB free storage." },
    { icon: "🌍", title: "Public Sharing", desc: "Share files publicly and discover content from other users worldwide." },
    { icon: "🔒", title: "Secure & Private", desc: "Your private files stay private. You control what's shared." },
    { icon: "📁", title: "Organized Folders", desc: "Keep your files organized with unlimited folders and subfolders." },
    { icon: "🔗", title: "Share Links", desc: "Generate secure share links with automatic 7-day expiry." },
    { icon: "👑", title: "Admin Controls", desc: "Powerful admin panel for managing users and system content." },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">☁️</span>
            <span className="text-xl font-bold text-indigo-600">CloudVault</span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/login")}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-indigo-600 transition"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate("/register")}
              className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <div className="text-7xl mb-6">☁️</div>
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          Your Files, <span className="text-indigo-600">Everywhere</span>
        </h1>
        <p className="text-xl text-gray-500 mb-8 max-w-2xl mx-auto">
          CloudVault is a modern cloud file management platform. Upload, organize, share and discover files from anywhere in the world.
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => navigate("/register")}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition text-lg"
          >
            Start Free — 25GB Storage
          </button>
          <button
            onClick={() => navigate("/login")}
            className="px-8 py-3 border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl transition text-lg"
          >
            Sign In
          </button>
        </div>
        <p className="text-gray-400 text-sm mt-4">No credit card required · Free forever</p>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
          Everything you need in one place
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition">
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="bg-indigo-600 text-white py-16 mt-10">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-indigo-200 mb-8">Join CloudVault today and get 25GB of free cloud storage.</p>
          <button
            onClick={() => navigate("/register")}
            className="px-8 py-3 bg-white text-indigo-600 font-semibold rounded-xl hover:bg-indigo-50 transition text-lg"
          >
            Create Free Account
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-6">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-400 text-sm">
          © 2026 CloudVault · Built with FastAPI & React
        </div>
      </footer>
    </div>
  );
}