export default function Navbar() {
    return (
      <header className="glass">
        <div className="container-xl flex h-16 items-center justify-between">
          {/* Left: Portel wordmark (text only) */}
          <div className="text-xl font-semibold tracking-tight">Portel</div>
  
          {/* Right: audience line (visible on mobile, slightly smaller) */}
          <div className="text-xs text-gray-600 sm:text-sm">
            <span className="opacity-70">Made for</span>{" "}
            <span className="font-medium">creators</span>
            <span className="opacity-50"> · </span>
            <span className="font-medium">musicians</span>
            <span className="opacity-50"> · </span>
            <span className="font-medium">small businesses</span>
          </div>
        </div>
      </header>
    );
  }