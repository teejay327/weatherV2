import Header from './components/UI/Navigation/Header.jsx';
import Sidebar from './components/UI/Sidebar.jsx';
import { Outlet } from 'react-router-dom';
import { AuthProvider } from './components/shared/context/auth-context.jsx';
import Footer from "./components/shared/layout/Footer.jsx";

const App2 = () => {

  return (
    <AuthProvider>
        <div className="flex flex-col min-h-screen bg-weather-teal">
          <Header />
          <div className="flex flex-1 overflow-hidden">
            <Sidebar />
            <div className="hidden md:block border-l-2 border-teal-500/40"></div>
            <div className="flex-1 min-w-0 px-3 overflow-auto">
              <Outlet />
            </div>
          </div>
          <Footer />
        </div>
    </AuthProvider>
  );
};

export default App2;