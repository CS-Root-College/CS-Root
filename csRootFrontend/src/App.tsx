import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";

import { useAuth } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";

import { Login } from "./pages/Login";
import { CreateAccount } from "./pages/CreateAccount";
import { VerifyEmailOtp } from "./pages/VerifyEmailOtp";
import { Home } from "./pages/Home";
import { Compiler } from "./pages/Compiler";
import { Profile } from "./pages/Profile";
import DSAProblem from "./pages/DsaProblem";
import DSAProblems from "./pages/AllDsaProblems";
import AllSubmissionsPage from "./pages/Submissions";
import { ForgetPassword } from "./pages/ForgetPassword";
import { ResetPassword } from "./pages/ResetPassword";
import AdminPage from "./pages/admin/Admin";
import CreateResource from "./pages/admin/resources/CreateResource";
import NotesManagement from "./pages/admin/NotesManagement";
import ResourceManagement from "./pages/admin/ResourceManagement";
import Settings from "./pages/Settings";

// Notes page
import Notes from "./pages/Notes";
import { Dashboard } from "./pages/Dashboard";
import Resources from "./pages/admin/resources/Resources";
import ResourceDetails from "./pages/admin/resources/ResourceDetails";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import AdminContacts from "./pages/admin/contactUs/GetAllContacts";
import SyllabusPage from "./pages/admin/syllabus/Syllabus";

function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-black text-white">
      <div className="text-center">
        <h1 className="text-4xl font-bold">404</h1>
        <p className="mt-2 text-zinc-500">Page not found</p>
      </div>
    </div>
  );
}

function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen bg-black" />;
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-black">
        <Navbar />

        <main>
          <Routes>
            {/* Home */}
            <Route path="/" element={<Home />} />

            <Route path="/compiler" element={<Compiler />} />

            {/* Authentication */}
            <Route path="/login" element={<Login />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/register" element={<CreateAccount />} />
            <Route path="/verify-email-otp" element={<VerifyEmailOtp />} />
            <Route path="/forgetpassword" element={<ForgetPassword />} />
            <Route path="/resetpassword" element={<ResetPassword />} />

            {/* DSA */}
            <Route path="/practice/dsa/:slug" element={<DSAProblem />} />
            <Route path="/practice/dsa" element={<DSAProblems />} />
            <Route path="/submissions" element={<AllSubmissionsPage />} />

            {/* Admin */}
            <Route
              path="/admin/notes"
              element={<NotesManagement isAdmin={user?.role === "admin"} />}
            />
            <Route
              path="/admin"
              element={<AdminPage isAdmin={user?.role === "admin"} />}
            />
            <Route
              path="/admin/syllabus"
              element={<SyllabusPage/>}
            />
            <Route
              path="/resources/create"
              element={<CreateResource />}
            />
            <Route path="/admin/resources" element={<ResourceManagement />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/resources/:slug" element={<ResourceDetails />} />
            <Route path="/admin/contacts" element={<AdminContacts />} />

            {/* Notes */}
            <Route path="/resources/notes" element={<Notes />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<ContactUs />} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <Analytics />
      </div>
    </BrowserRouter>
  );
}

export default App;
