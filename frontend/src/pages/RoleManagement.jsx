import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const RoleManagement = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { hasPermission } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    permissionIds: []
  });

  useEffect(() => {
    fetchRoles();
    fetchPermissions();
  }, []);

  const fetchRoles = async () => {
    try {
      const response = await axios.get('/api/roles');
      setRoles(response.data.roles);
    } catch (error) {
      setError('Failed to fetch roles');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await axios.get('/api/roles/permissions');
      setPermissions(response.data.permissions);
    } catch (error) {
      console.error('Failed to fetch permissions:', error);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/roles', formData);
      setShowCreateModal(false);
      setFormData({ name: '', permissionIds: [] });
      fetchRoles();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create role');
    }
  };

  const handleUpdatePermissions = async (roleId, permissionIds) => {
    try {
      await axios.post(`/api/roles/${roleId}/permissions`, { permissionIds });
      fetchRoles();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update permissions');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Role Management</h1>
          {hasPermission('ROLE_ASSIGN') && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md"
            >
              Create Role
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {roles.map((role) => (
              <li key={role.id} className="px-6 py-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">{role.name}</h3>
                  <div className="mb-2">
                    <p className="text-sm text-gray-600 mb-1">Permissions:</p>
                    <div className="flex flex-wrap gap-2">
                      {role.permissions.length > 0 ? (
                        role.permissions.map((perm) => (
                          <span
                            key={perm}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                          >
                            {perm}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-gray-400">No permissions assigned</span>
                      )}
                    </div>
                  </div>
                  {hasPermission('ROLE_ASSIGN') && (
                    <div className="mt-3">
                      <label className="block text-sm font-medium mb-2">
                        Update Permissions:
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {permissions.map((perm) => (
                          <label key={perm.id} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={role.permissions.includes(perm.name)}
                              onChange={async (e) => {
                                const currentPermissionIds = role.permissions
                                  .map(p => permissions.find(perm => perm.name === p)?.id)
                                  .filter(Boolean);
                                
                                const newPermissionIds = e.target.checked
                                  ? [...currentPermissionIds, perm.id]
                                  : currentPermissionIds.filter(id => id !== perm.id);
                                
                                await handleUpdatePermissions(role.id, newPermissionIds);
                              }}
                            />
                            <span className="text-sm">{perm.name}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <h3 className="text-lg font-bold mb-4">Create Role</h3>
              <form onSubmit={handleCreate}>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Role Name"
                    required
                    className="w-full px-3 py-2 border rounded-md"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                  <div>
                    <label className="block text-sm font-medium mb-2">Permissions</label>
                    <div className="max-h-48 overflow-y-auto space-y-2">
                      {permissions.map((perm) => (
                        <label key={perm.id} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={formData.permissionIds.includes(perm.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({
                                  ...formData,
                                  permissionIds: [...formData.permissionIds, perm.id]
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  permissionIds: formData.permissionIds.filter(
                                    (id) => id !== perm.id
                                  )
                                });
                              }
                            }}
                          />
                          <span className="text-sm">{perm.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex justify-end space-x-2 mt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 border rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md"
                  >
                    Create
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoleManagement;
