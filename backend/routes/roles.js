import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, checkPermission } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// All role routes require authentication and ROLE_VIEW permission
router.use(authenticate);
router.use(checkPermission('ROLE_VIEW'));

// GET /api/roles - Get all roles with their permissions
router.get('/', async (req, res) => {
  try {
    const roles = await prisma.role.findMany({
      include: {
        permissions: {
          include: {
            permission: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    const rolesWithPermissions = roles.map(role => ({
      id: role.id,
      name: role.name,
      permissions: role.permissions.map(rp => rp.permission.name)
    }));

    res.json({ roles: rolesWithPermissions });
  } catch (error) {
    console.error('Get roles error:', error);
    res.status(500).json({ message: 'Failed to fetch roles', error: error.message });
  }
});

// POST /api/roles - Create role and assign permissions (requires ROLE_ASSIGN)
router.post('/', checkPermission('ROLE_ASSIGN'), async (req, res) => {
  try {
    const { name, permissionIds } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Role name is required' });
    }

    // Check if role already exists
    const existingRole = await prisma.role.findUnique({
      where: { name }
    });

    if (existingRole) {
      return res.status(400).json({ message: 'Role already exists' });
    }

    // Create role with permissions
    const role = await prisma.role.create({
      data: {
        name,
        permissions: permissionIds && permissionIds.length > 0 ? {
          create: permissionIds.map(permissionId => ({
            permissionId
          }))
        } : undefined
      },
      include: {
        permissions: {
          include: {
            permission: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    res.status(201).json({
      message: 'Role created successfully',
      role: {
        id: role.id,
        name: role.name,
        permissions: role.permissions.map(rp => rp.permission.name)
      }
    });
  } catch (error) {
    console.error('Create role error:', error);
    res.status(500).json({ message: 'Failed to create role', error: error.message });
  }
});

// POST /api/roles/:roleId/permissions - Assign permissions to role (requires ROLE_ASSIGN)
router.post('/:roleId/permissions', checkPermission('ROLE_ASSIGN'), async (req, res) => {
  try {
    const { roleId } = req.params;
    const { permissionIds } = req.body;

    if (!permissionIds || !Array.isArray(permissionIds)) {
      return res.status(400).json({ message: 'Permission IDs array is required' });
    }

    // Check if role exists
    const role = await prisma.role.findUnique({
      where: { id: roleId }
    });

    if (!role) {
      return res.status(404).json({ message: 'Role not found' });
    }

    // Delete existing permissions
    await prisma.rolePermission.deleteMany({
      where: { roleId }
    });

    // Add new permissions
    if (permissionIds.length > 0) {
      await prisma.rolePermission.createMany({
        data: permissionIds.map(permissionId => ({
          roleId,
          permissionId
        }))
      });
    }

    // Fetch updated role
    const updatedRole = await prisma.role.findUnique({
      where: { id: roleId },
      include: {
        permissions: {
          include: {
            permission: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    res.json({
      message: 'Permissions assigned successfully',
      role: {
        id: updatedRole.id,
        name: updatedRole.name,
        permissions: updatedRole.permissions.map(rp => rp.permission.name)
      }
    });
  } catch (error) {
    console.error('Assign permissions error:', error);
    res.status(500).json({ message: 'Failed to assign permissions', error: error.message });
  }
});

// POST /api/roles/:roleId/users/:userId - Assign role to user (requires ROLE_ASSIGN)
router.post('/:roleId/users/:userId', checkPermission('ROLE_ASSIGN'), async (req, res) => {
  try {
    const { roleId, userId } = req.params;

    // Check if role exists
    const role = await prisma.role.findUnique({
      where: { id: roleId }
    });

    if (!role) {
      return res.status(404).json({ message: 'Role not found' });
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Assign role to user (upsert to handle duplicates)
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId,
          roleId
        }
      },
      update: {},
      create: {
        userId,
        roleId
      }
    });

    // Fetch updated user
    const updatedUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: {
            role: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    res.json({
      message: 'Role assigned successfully',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        roles: updatedUser.roles.map(ur => ur.role.name)
      }
    });
  } catch (error) {
    console.error('Assign role error:', error);
    res.status(500).json({ message: 'Failed to assign role', error: error.message });
  }
});

// GET /api/roles/permissions - Get all available permissions
router.get('/permissions', async (req, res) => {
  try {
    const permissions = await prisma.permission.findMany({
      orderBy: { name: 'asc' }
    });

    res.json({ permissions });
  } catch (error) {
    console.error('Get permissions error:', error);
    res.status(500).json({ message: 'Failed to fetch permissions', error: error.message });
  }
});

export default router;
