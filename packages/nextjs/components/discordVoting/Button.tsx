export default function Button() {
  const handleLogin = () => {
    window.location.href = '/api/auth/discord'; // now the backend handles it
  };

  return (
    <button
      onClick={handleLogin}
      className="text-xl border-2 py-2 px-5 rounded-xl bg-gradient-to-br from-green-400/20 to-green-200/20 border-green-400 text-green-400 shadow-lg shadow-green-500/20"
    >
      Connect Discord
    </button>
  );
}
