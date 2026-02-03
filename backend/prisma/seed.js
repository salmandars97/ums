import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create Permissions
  const permissions = [
    'DASHBOARD_VIEW',
    'USER_VIEW',
    'USER_CREATE',
    'USER_UPDATE',
    'USER_DELETE',
    'ROLE_VIEW',
    'ROLE_ASSIGN'
  ];

  const createdPermissions = {};
  for (const permName of permissions) {
    const perm = await prisma.permission.upsert({
      where: { name: permName },
      update: {},
      create: { name: permName }
    });
    createdPermissions[permName] = perm;
    console.log(`Created permission: ${permName}`);
  }

  // Create Roles
  const roles = {
    ADMIN: ['DASHBOARD_VIEW', 'USER_VIEW', 'USER_CREATE', 'USER_UPDATE', 'USER_DELETE', 'ROLE_VIEW', 'ROLE_ASSIGN'],
    MANAGER: ['DASHBOARD_VIEW', 'USER_VIEW', 'USER_CREATE', 'USER_UPDATE'],
    EDITOR: ['USER_VIEW', 'USER_UPDATE'],
    VIEWER: ['USER_VIEW']
  };

  const createdRoles = {};
  for (const [roleName, permNames] of Object.entries(roles)) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName }
    });
    createdRoles[roleName] = role;

    // Assign permissions to role
    for (const permName of permNames) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: createdPermissions[permName].id
          }
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: createdPermissions[permName].id
        }
      });
    }
    console.log(`Created role: ${roleName} with permissions: ${permNames.join(', ')}`);
  }

  // Create default admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword
    }
  });

  // Assign ADMIN role to admin user
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: createdRoles.ADMIN.id
      }
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: createdRoles.ADMIN.id
    }
  });

  console.log('Created admin user: admin@example.com / admin123');
  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
