// components/Layout.tsx
import React, { useState } from "react";
import {
  LayoutDashboard,
  Wrench,
  User,
  Package,
  FolderOpen,
  Layers,
  FileText,
  Settings,
  ShoppingCart,
  MessageSquare,
  Mail,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { ModuleType, AdminUser } from "../types";

interface LayoutProps {
  currentModule: ModuleType;
  onModuleChange: (module: ModuleType) => void;
  children: React.ReactNode;
  user: AdminUser | null;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({
  currentModule,
  onModuleChange,
  children,
  user,
  onLogout,
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigationItems = [
    { id: "products" as ModuleType, label: "Products", icon: Package },
    { id: "categories" as ModuleType, label: "Categories", icon: FolderOpen },
    {
      id: "subCategories" as ModuleType,
      label: "Sub Categories",
      icon: Layers,
    },
    {
      id: "dynamicOptions" as ModuleType,
      label: "Dynamic Options",
      icon: Settings,
    },
    { id: "blogs" as ModuleType, label: "Blogs", icon: FileText },
    { id: "services" as ModuleType, label: "Services", icon: Wrench },
    { id: "orders" as ModuleType, label: "Orders", icon: ShoppingCart },
    {
      id: "enquirySection" as ModuleType,
      label: "Enquiry Section",
      icon: MessageSquare,
    },
    { id: "contacts" as ModuleType, label: "Contact Us", icon: Mail },
  ];

  const handleModuleChange = (module: ModuleType) => {
    onModuleChange(module);
    // Close sidebar on mobile after selecting a module
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed md:relative
        w-64 bg-white shadow-lg border-r border-gray-200
        transform transition-transform duration-300 ease-in-out
        h-screen z-30 flex flex-col
        ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }
      `}
      >
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-200 flex justify-between items-center flex-shrink-0">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">Manage your business</p>
          </div>
          <button
            onClick={toggleSidebar}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <nav className="flex-1 overflow-y-auto">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentModule === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleModuleChange(item.id)}
                className={`w-full flex items-center px-6 py-3 text-left transition-all duration-200 hover:bg-blue-50 ${
                  isActive
                    ? "bg-blue-50 text-blue-600 border-r-2 border-blue-600"
                    : "text-gray-700 hover:text-blue-600"
                }`}
              >
                <Icon size={20} className="mr-3" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Fixed Sidebar Footer */}
        <div className="border-t border-gray-200 bg-white p-6 flex-shrink-0">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <User size={20} className="text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">
                {user?.name || "Admin User"}
              </p>
              <p className="text-xs text-gray-600">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center text-gray-700 hover:text-red-600 transition-colors w-full"
          >
            <LogOut size={16} className="mr-2" />
            <span className="text-sm">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 flex-shrink-0">
          <div className="px-4 md:px-8 py-4 flex items-center justify-between md:justify-start">
            {/* Mobile menu button */}
            <button
              onClick={toggleSidebar}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              <Menu size={20} />
            </button>

            <h2 className="text-2xl font-bold text-gray-900 capitalize">
              {currentModule
                .replace(/([A-Z])/g, " $1")
                .replace(/^./, (str) => str.toUpperCase())}
            </h2>
          </div>
        </header>

        {/* Scrollable Main Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          <div className="p-4 md:p-8 min-h-full">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
