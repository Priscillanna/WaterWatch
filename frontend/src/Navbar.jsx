function Navbar({ navigate }) {
  return (
    <header className="navbar">
      <button className="brand" onClick={() => navigate("home")}>
        <span className="brand-icon">💧</span>
        <span>Water<span>Watch</span></span>
      </button>

      <nav>
        <button onClick={() => navigate("myreports")}>
          My Reports
        </button>

        <button onClick={() => navigate("admin")}>
          Admin
        </button>

        <button onClick={() => navigate("home")}>
          Home
        </button>

        <button onClick={() => navigate("report")}>
          Report Issue
        </button>

        <button onClick={() => navigate("community")}>
          Community Reports
        </button>

        <button className="nav-cta" onClick={() => navigate("report")}>
          Report a Problem
        </button>
      </nav>
    </header>
  );
}

export default Navbar;
