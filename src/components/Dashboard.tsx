import React from 'react';
import { Package, FolderOpen, Wrench, MessageSquare, TrendingUp, Users, DollarSign } from 'lucide-react';

const Dashboard: React.FC = () => {
  const stats = [
    {
      title: 'Total Products',
      value: '2,543',
      change: '+12%',
      changeType: 'positive' as const,
      icon: Package,
      color: 'blue'
    },
    {
      title: 'Categories',
      value: '18',
      change: '+2',
      changeType: 'positive' as const,
      icon: FolderOpen,
      color: 'green'
    },
    {
      title: 'Active Services',
      value: '7',
      change: '+1',
      changeType: 'positive' as const,
      icon: Wrench,
      color: 'purple'
    },
    {
      title: 'New Inquiries',
      value: '45',
      change: '+8%',
      changeType: 'positive' as const,
      icon: MessageSquare,
      color: 'orange'
    }
  ];

  const recentActivity = [
    { action: 'New product added', item: 'Wireless Headphones', time: '2 hours ago' },
    { action: 'Category updated', item: 'Electronics', time: '4 hours ago' },
    { action: 'Service activated', item: 'Technical Support', time: '1 day ago' },
    { action: 'Inquiry received', item: 'Product Question', time: '2 days ago' }
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className={`text-xs flex items-center mt-1 ${
                    stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    <TrendingUp size={12} className="mr-1" />
                    {stat.change} from last month
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${
                  stat.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                  stat.color === 'green' ? 'bg-green-100 text-green-600' :
                  stat.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                  'bg-orange-100 text-orange-600'
                }`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                  <p className="text-sm text-gray-600">{activity.item}</p>
                  <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <button className="flex flex-col items-center p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-all group">
              <Package size={24} className="text-gray-400 group-hover:text-blue-500 mb-2" />
              <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600">Add Product</span>
            </button>
            <button className="flex flex-col items-center p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-green-500 hover:bg-green-50 transition-all group">
              <FolderOpen size={24} className="text-gray-400 group-hover:text-green-500 mb-2" />
              <span className="text-sm font-medium text-gray-700 group-hover:text-green-600">New Category</span>
            </button>
            <button className="flex flex-col items-center p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-purple-500 hover:bg-purple-50 transition-all group">
              <Wrench size={24} className="text-gray-400 group-hover:text-purple-500 mb-2" />
              <span className="text-sm font-medium text-gray-700 group-hover:text-purple-600">Add Service</span>
            </button>
            <button className="flex flex-col items-center p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-orange-500 hover:bg-orange-50 transition-all group">
              <MessageSquare size={24} className="text-gray-400 group-hover:text-orange-500 mb-2" />
              <span className="text-sm font-medium text-gray-700 group-hover:text-orange-600">View Contacts</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;