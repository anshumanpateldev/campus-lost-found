
import { Outlet } from "react-router-dom";
import StudentHeader from "../components/StudentHeader";
import Footer from "../components/Footer";

function StudentLayout() {
  return (
    <div className="student-layout">
      <StudentHeader />

      <main className="layout-main">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default StudentLayout;
