
import { Outlet } from "react-router-dom";
import PublicHeader from "../components/PublicHeader";
import Footer from "../components/Footer";

function PublicLayout() {
  return (
    <div className="public-layout">
      <PublicHeader />

      <main className="layout-main">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default PublicLayout;
