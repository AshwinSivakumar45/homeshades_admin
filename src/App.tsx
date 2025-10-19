// App.tsx
import React, { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import Products from "./components/modules/Products";
import Categories from "./components/modules/Categories";
import Services from "./components/modules/Services";
import Contacts from "./components/modules/Contacts";
import SubCategory from "./components/modules/SubCategory";
import Login from "./components/modules/Login";
import { ModuleType } from "./types";
import Options from "./components/modules/option";
import ContentManagement from "./components/modules/ContentManagement";
import Orders from "./components/modules/orders";
import EnquirySection from "./components/modules/EnquirySection";
import { ToastContainer } from "react-toastify";

const AppContent: React.FC = () => {
  const [currentModule, setCurrentModule] = useState<ModuleType>("products");
  const { authState, isLoading, logout } = useAuth();

  const renderCurrentModule = () => {
    switch (currentModule) {
      case "dashboard":
        return <Dashboard />;
      case "products":
        return <Products />;
      case "categories":
        return <Categories />;
      case "subCategories":
        return <SubCategory />;
      case "services":
        return <Services />;
      case "dynamicOptions":
        return <Options />;
      case "blogs":
        return <ContentManagement />;
      case "contacts":
        return <Contacts />;
      case "orders":
        return <Orders />;
      case "enquirySection":
        return <EnquirySection />;
      default:
        return <Dashboard />;
    }
  };

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login if not authenticated
  if (!authState.isAuthenticated) {
    return <Login />;
  }

  // Show main app if authenticated
  return (
    <Layout
      currentModule={currentModule}
      onModuleChange={setCurrentModule}
      user={authState.user}
      onLogout={logout}
    >
      {renderCurrentModule()}
    </Layout>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
      <ToastContainer/>
    </AuthProvider>
  );
}

export default App;
