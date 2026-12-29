
import { Outlet } from "react-router-dom";
import PublicHeader from "../components/PublicHeader";
import StudentHeader from "../components/StudentHeader";
import Footer from "../components/Footer";

function AppLayout() {
  const token = localStorage.getItem("token");

  return (
    <div className="app-layout">
      {token ? <StudentHeader /> : <PublicHeader />}

      <main className="layout-main">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default AppLayout;
