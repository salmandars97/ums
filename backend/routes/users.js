import express from 'express';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { authenticate, checkPermission } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

// All user routes require authentication
router.use(authenticate);

// GET /api/users - Requires USER_VIEW permission
router.get('/', checkPermission('USER_VIEW'), async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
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

    const usersWithRoles = users.map(user => ({
      ...user,
      roles: user.roles.map(ur => ur.role.name)
    }));

    res.json({ users: usersWithRoles });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
});

// POST /api/users - Requires USER_CREATE permission
router.post('/', checkPermission('USER_CREATE'), async (req, res) => {
  try {
    const { name, email, password, roleIds } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user with roles
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        roles: roleIds && roleIds.length > 0 ? {
          create: roleIds.map(roleId => ({
            roleId
          }))
        } : undefined
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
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

    res.status(201).json({
      message: 'User created successfully',
      user: {
        ...user,
        roles: user.roles.map(ur => ur.role.name)
      }
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Failed to create user', error: error.message });
  }
});

// PUT /api/users/:id - Requires USER_UPDATE permission
router.put('/:id', checkPermission('USER_UPDATE'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, roleIds } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prepare update data
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (password) updateData.password = await bcrypt.hash(password, 10);

    // Update user
    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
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

    // Update roles if provided
    if (roleIds !== undefined) {
      // Delete existing roles
      await prisma.userRole.deleteMany({
        where: { userId: id }
      });

      // Add new roles
      if (roleIds.length > 0) {
        await prisma.userRole.createMany({
          data: roleIds.map(roleId => ({
            userId: id,
            roleId
          }))
        });
      }

      // Fetch updated user with roles
      const updatedUser = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
          updatedAt: true,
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

      return res.json({
        message: 'User updated successfully',
        user: {
          ...updatedUser,
          roles: updatedUser.roles.map(ur => ur.role.name)
        }
      });
    }

    res.json({
      message: 'User updated successfully',
      user: {
        ...user,
        roles: user.roles.map(ur => ur.role.name)
      }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Failed to update user', error: error.message });
  }
});

// DELETE /api/users/:id - Requires USER_DELETE permission
router.delete('/:id', checkPermission('USER_DELETE'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete user (cascade will handle user_roles)
    await prisma.user.delete({
      where: { id }
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Failed to delete user', error: error.message });
  }
});

export default router;
