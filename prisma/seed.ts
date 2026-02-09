// prisma/seed.ts
// Run: npx prisma db seed

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create super admin user (database administrator)
  const superAdminPassword = await bcrypt.hash('superadmin123', 10)
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@allcleanmasters.com' },
    update: {},
    create: {
      email: 'superadmin@allcleanmasters.com',
      name: 'Super Admin',
      password: superAdminPassword,
      role: 'super_admin',
      status: 'active',
    },
  })
  console.log('✅ Super Admin user created:', superAdmin.email)

  // Create admin user (business administrator)
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@allcleanmasters.com' },
    update: { status: 'active' },
    create: {
      email: 'admin@allcleanmasters.com',
      name: 'Admin AllClean',
      password: adminPassword,
      role: 'admin',
      status: 'active',
    },
  })
  console.log('✅ Admin user created:', admin.email)

  // Create manager user
  const managerPassword = await bcrypt.hash('manager123', 10)
  const manager = await prisma.user.upsert({
    where: { email: 'manager@allcleanmasters.com' },
    update: { status: 'active' },
    create: {
      email: 'manager@allcleanmasters.com',
      name: 'John Manager',
      password: managerPassword,
      role: 'manager',
      status: 'active',
    },
  })
  console.log('✅ Manager user created:', manager.email)

  // Create crew user
  const crewPassword = await bcrypt.hash('crew123', 10)
  const crew = await prisma.user.upsert({
    where: { email: 'crew@allcleanmasters.com' },
    update: { status: 'active' },
    create: {
      email: 'crew@allcleanmasters.com',
      name: 'Jane Crew Member',
      password: crewPassword,
      role: 'crew',
      status: 'active',
    },
  })
  console.log('✅ Crew user created:', crew.email)

  // Create regular user
  const userPassword = await bcrypt.hash('user123', 10)
  const regularUser = await prisma.user.upsert({
    where: { email: 'user@allcleanmasters.com' },
    update: { status: 'active' },
    create: {
      email: 'user@allcleanmasters.com',
      name: 'Regular User',
      password: userPassword,
      role: 'user',
      status: 'active',
    },
  })
  console.log('✅ Regular user created:', regularUser.email)

  // Create settings
  const settings = await prisma.businessSettings.upsert({
    where: { id: 'settings' },
    update: {},
    create: {
      businessName: 'AllClean Masters',
      phone: '(816) 555-CLEAN',
      email: 'info@allcleanmasters.com',
      serviceArea: 'Kansas City Metro (KS & MO)',
      bufferMinutes: 30,
      autoOptimize: true,
      workStartHour: 6,
      workEndHour: 20,
    },
  })
  console.log('✅ Settings created')

  console.log('✅ Database seeding completed!')
  console.log('\n📋 Test Credentials:')
  console.log('  Super Admin: superadmin@allcleanmasters.com / superadmin123')
  console.log('  Admin: admin@allcleanmasters.com / admin123')
  console.log('  Manager: manager@allcleanmasters.com / manager123')
  console.log('  Crew: crew@allcleanmasters.com / crew123')
  console.log('  User: user@allcleanmasters.com / user123')
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
