import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, hasPermission } = useAuth();

  if (!hasPermission('DASHBOARD_VIEW')) {
    return (
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h1>
            <p className="text-gray-600">You don't have permission to view the dashboard.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Dashboard</h1>
          <div className="space-y-4">
            <div>
              <p className="text-lg text-gray-700">
                Welcome, <span className="font-semibold">{user?.name}</span>!
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-2">Your Permissions</h2>
                <ul className="list-disc list-inside space-y-1">
                  {user?.permissions?.map((perm) => (
                    <li key={perm} className="text-gray-600">
                      {perm}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-2">Your Roles</h2>
                <ul className="list-disc list-inside space-y-1">
                  {user?.roles?.map((role) => (
                    <li key={role} className="text-gray-600">
                      {role}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
