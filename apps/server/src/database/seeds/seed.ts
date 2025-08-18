import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import AppDataSource from '../data-source';
import { User } from '../../users/entities/user.entity';
import { Role } from '../../users/entities/role.entity';
import { Permission } from '../../users/entities/permission.entity';
import { FiscalYear } from '../../planning/entities/fiscal-year.entity';
import { BudgetHead } from '../../planning/entities/budget-head.entity';
enum UserRole {
  DIRECTOR = 'director',
  POLICY_PLANNER = 'policy_planner',
  PROJECT_OWNER = 'project_owner',
  PROCUREMENT_OFFICER = 'procurement_officer',
  FINANCE_OFFICER = 'finance_officer',
  INTERNAL_AUDITOR = 'internal_auditor',
  INVENTORY_OFFICER = 'inventory_officer',
}

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('🌱 Starting database seeding...');

    // Seed permissions
    await seedPermissions();
    console.log('✅ Permissions seeded');

    // Seed roles
    await seedRoles();
    console.log('✅ Roles seeded');

    // Seed users
    await seedUsers();
    console.log('✅ Users seeded');

    // Seed fiscal year
    await seedFiscalYear();
    console.log('✅ Fiscal year seeded');

    // Seed budget heads
    await seedBudgetHeads();
    console.log('✅ Budget heads seeded');

    console.log('🎉 Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await AppDataSource.destroy();
  }
}

async function seedPermissions() {
  const permissionRepository = AppDataSource.getRepository(Permission);

  const permissions = [
    // Auth permissions
    { name: 'auth:login', displayName: 'เข้าสู่ระบบ', module: 'auth', action: 'login' },
    { name: 'auth:logout', displayName: 'ออกจากระบบ', module: 'auth', action: 'logout' },
    
    // User permissions
    { name: 'users:create', displayName: 'สร้างผู้ใช้', module: 'users', action: 'create' },
    { name: 'users:read', displayName: 'ดูข้อมูลผู้ใช้', module: 'users', action: 'read' },
    { name: 'users:update', displayName: 'แก้ไขผู้ใช้', module: 'users', action: 'update' },
    { name: 'users:delete', displayName: 'ลบผู้ใช้', module: 'users', action: 'delete' },
    
    // Role permissions
    { name: 'roles:create', displayName: 'สร้างบทบาท', module: 'users', action: 'create', resource: 'roles' },
    { name: 'roles:read', displayName: 'ดูข้อมูลบทบาท', module: 'users', action: 'read', resource: 'roles' },
    { name: 'roles:update', displayName: 'แก้ไขบทบาท', module: 'users', action: 'update', resource: 'roles' },
    { name: 'roles:delete', displayName: 'ลบบทบาท', module: 'users', action: 'delete', resource: 'roles' },
    
    // Planning permissions
    { name: 'planning:create', displayName: 'สร้างแผน', module: 'planning', action: 'create' },
    { name: 'planning:read', displayName: 'ดูแผน', module: 'planning', action: 'read' },
    { name: 'planning:update', displayName: 'แก้ไขแผน', module: 'planning', action: 'update' },
    { name: 'planning:delete', displayName: 'ลบแผน', module: 'planning', action: 'delete' },
    { name: 'planning:approve', displayName: 'อนุมัติแผน', module: 'planning', action: 'approve' },
    
    // Procurement permissions
    { name: 'procurement:create', displayName: 'สร้างใบขอซื้อ', module: 'procurement', action: 'create' },
    { name: 'procurement:read', displayName: 'ดูข้อมูลจัดซื้อ', module: 'procurement', action: 'read' },
    { name: 'procurement:update', displayName: 'แก้ไขจัดซื้อ', module: 'procurement', action: 'update' },
    { name: 'procurement:delete', displayName: 'ลบจัดซื้อ', module: 'procurement', action: 'delete' },
    { name: 'procurement:approve', displayName: 'อนุมัติจัดซื้อ', module: 'procurement', action: 'approve' },
    
    // Inventory permissions
    { name: 'inventory:create', displayName: 'เพิ่มสินค้า', module: 'inventory', action: 'create' },
    { name: 'inventory:read', displayName: 'ดูคลังสินค้า', module: 'inventory', action: 'read' },
    { name: 'inventory:update', displayName: 'แก้ไขคลังสินค้า', module: 'inventory', action: 'update' },
    { name: 'inventory:delete', displayName: 'ลบสินค้า', module: 'inventory', action: 'delete' },
    
    // Finance permissions
    { name: 'finance:create', displayName: 'สร้างรายการการเงิน', module: 'finance', action: 'create' },
    { name: 'finance:read', displayName: 'ดูข้อมูลการเงิน', module: 'finance', action: 'read' },
    { name: 'finance:update', displayName: 'แก้ไขการเงิน', module: 'finance', action: 'update' },
    { name: 'finance:delete', displayName: 'ลบรายการการเงิน', module: 'finance', action: 'delete' },
    { name: 'finance:approve', displayName: 'อนุมัติการเงิน', module: 'finance', action: 'approve' },
    
    // Reports permissions
    { name: 'reports:read', displayName: 'ดูรายงาน', module: 'reports', action: 'read' },
    { name: 'reports:export', displayName: 'ส่งออกรายงาน', module: 'reports', action: 'export' },
  ];

  for (const permissionData of permissions) {
    const existingPermission = await permissionRepository.findOne({
      where: { name: permissionData.name },
    });

    if (!existingPermission) {
      const permission = permissionRepository.create({
        ...permissionData,
        description: `${permissionData.displayName} permission`,
        createdBy: 'system',
      });

      await permissionRepository.save(permission);
    }
  }
}

async function seedRoles() {
  const roleRepository = AppDataSource.getRepository(Role);
  const permissionRepository = AppDataSource.getRepository(Permission);

  const roleConfigs = [
    {
      name: 'director',
      displayName: 'ผู้อำนวยการ',
      description: 'ผู้อำนวยการโรงเรียน มีสิทธิ์เข้าถึงทุกฟังก์ชัน',
      permissions: ['*'], // All permissions
    },
    {
      name: 'policy_planner',
      displayName: 'ฝ่ายนโยบายและแผน',
      description: 'เจ้าหน้าที่ฝ่ายนโยบายและแผน',
      permissions: [
        'auth:login', 'auth:logout',
        'planning:create', 'planning:read', 'planning:update', 'planning:delete',
        'reports:read', 'reports:export',
      ],
    },
    {
      name: 'project_owner',
      displayName: 'เจ้าของโครงการ',
      description: 'ผู้รับผิดชอบโครงการ',
      permissions: [
        'auth:login', 'auth:logout',
        'planning:read', 'planning:create', 'planning:update',
        'procurement:create', 'procurement:read',
        'reports:read',
      ],
    },
    {
      name: 'procurement_officer',
      displayName: 'เจ้าหน้าที่พัสดุ',
      description: 'เจ้าหน้าที่จัดซื้อจัดจ้าง',
      permissions: [
        'auth:login', 'auth:logout',
        'procurement:create', 'procurement:read', 'procurement:update', 'procurement:delete',
        'inventory:create', 'inventory:read', 'inventory:update',
        'reports:read',
      ],
    },
    {
      name: 'finance_officer',
      displayName: 'เจ้าหน้าที่การเงิน',
      description: 'เจ้าหน้าที่การเงินและบัญชี',
      permissions: [
        'auth:login', 'auth:logout',
        'finance:create', 'finance:read', 'finance:update', 'finance:delete',
        'procurement:read',
        'reports:read', 'reports:export',
      ],
    },
    {
      name: 'internal_auditor',
      displayName: 'ผู้ตรวจสอบภายใน',
      description: 'ผู้ตรวจสอบภายใน',
      permissions: [
        'auth:login', 'auth:logout',
        'planning:read', 'procurement:read', 'finance:read', 'inventory:read',
        'reports:read', 'reports:export',
      ],
    },
  ];

  for (const roleConfig of roleConfigs) {
    const existingRole = await roleRepository.findOne({
      where: { name: roleConfig.name },
    });

    if (!existingRole) {
      let permissions = [];

      if (roleConfig.permissions.includes('*')) {
        // Director gets all permissions
        permissions = await permissionRepository.find();
      } else {
        // Get specific permissions
        permissions = await permissionRepository.find({
          where: roleConfig.permissions.map(name => ({ name })),
        });
      }

      const role = roleRepository.create({
        name: roleConfig.name,
        displayName: roleConfig.displayName,
        description: roleConfig.description,
        permissions,
        createdBy: 'system',
      });

      await roleRepository.save(role);
    }
  }
}

async function seedUsers() {
  const userRepository = AppDataSource.getRepository(User);
  const roleRepository = AppDataSource.getRepository(Role);

  const users = [
    {
      username: 'director',
      password: 'Director123!',
      firstName: 'สมชาย',
      lastName: 'ใจดี',
      email: 'director@school.ac.th',
      position: 'ผู้อำนวยการ',
      department: 'ฝ่ายบริหาร',
      primaryRole: UserRole.DIRECTOR,
      roleName: 'director',
    },
    {
      username: 'planner',
      password: 'Planner123!',
      firstName: 'สุชาติ',
      lastName: 'ดีมาก',
      email: 'planner@school.ac.th',
      position: 'หัวหน้าฝ่ายนโยบายและแผน',
      department: 'ฝ่ายนโยบายและแผน',
      primaryRole: UserRole.POLICY_PLANNER,
      roleName: 'policy_planner',
    },
    {
      username: 'procurement',
      password: 'Procurement123!',
      firstName: 'มาลี',
      lastName: 'จริงใจ',
      email: 'procurement@school.ac.th',
      position: 'เจ้าหน้าที่พัสดุ',
      department: 'ฝ่ายพัสดุ',
      primaryRole: UserRole.PROCUREMENT_OFFICER,
      roleName: 'procurement_officer',
    },
    {
      username: 'finance',
      password: 'Finance123!',
      firstName: 'สมศรี',
      lastName: 'ซื่อสัตย์',
      email: 'finance@school.ac.th',
      position: 'เจ้าหน้าที่การเงิน',
      department: 'ฝ่ายการเงิน',
      primaryRole: UserRole.FINANCE_OFFICER,
      roleName: 'finance_officer',
    },
  ];

  for (const userData of users) {
    const existingUser = await userRepository.findOne({
      where: { username: userData.username },
    });

    if (!existingUser) {
      const role = await roleRepository.findOne({
        where: { name: userData.roleName },
      });

      const hashedPassword = await bcrypt.hash(userData.password, 12);

      const user = userRepository.create({
        username: userData.username,
        password: hashedPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        position: userData.position,
        department: userData.department,
        primaryRole: userData.primaryRole,
        roles: role ? [role] : [],
        createdBy: 'system',
      });

      await userRepository.save(user);
    }
  }
}

async function seedFiscalYear() {
  const fiscalYearRepository = AppDataSource.getRepository(FiscalYear);

  const currentYear = new Date().getFullYear();
  const gregorianYear = currentYear; // Use Gregorian year for YEAR column

  const existingFiscalYear = await fiscalYearRepository.findOne({
    where: { year: gregorianYear },
  });

  if (!existingFiscalYear) {
    const fiscalYear = fiscalYearRepository.create({
      year: gregorianYear,
      name: `ปีงบประมาณ พ.ศ. ${currentYear + 543}`,
      startDate: new Date(`${currentYear - 1}-10-01`),
      endDate: new Date(`${currentYear}-09-30`),
      carryOverAmount: 0,
      createdBy: 'system',
    });

    await fiscalYearRepository.save(fiscalYear);
  }
}

async function seedBudgetHeads() {
  const budgetHeadRepository = AppDataSource.getRepository(BudgetHead);
  const fiscalYearRepository = AppDataSource.getRepository(FiscalYear);

  const fiscalYear = await fiscalYearRepository.findOne({
    where: {},
    order: { year: 'DESC' },
  });

  if (!fiscalYear) return;

  const budgetHeads = [
    {
      code: '001',
      name: 'งบลงทุน - อาคารและสิ่งก่อสร้าง',
      description: 'งบลงทุนสำหรับก่อสร้างและปรับปรุงอาคาร',
      ratePerStudent: 5000,
      category: 'ลงทุน',
    },
    {
      code: '002',
      name: 'งบลงทุน - ครุภัณฑ์คอมพิวเตอร์',
      description: 'งบลงทุนสำหรับจัดซื้อครุภัณฑ์คอมพิวเตอร์',
      ratePerStudent: 2000,
      category: 'ลงทุน',
    },
    {
      code: '003',
      name: 'งบดำเนินงาน - วัสดุการเรียนการสอน',
      description: 'งบดำเนินงานสำหรับจัดซื้อวัสดุการเรียนการสอน',
      ratePerStudent: 1500,
      category: 'ดำเนินงาน',
    },
    {
      code: '004',
      name: 'งบดำเนินงาน - วัสดุสำนักงาน',
      description: 'งบดำเนินงานสำหรับจัดซื้อวัสดุสำนักงาน',
      ratePerStudent: 500,
      category: 'ดำเนินงาน',
    },
    {
      code: '005',
      name: 'งบบุคลากร - ค่าจ้างชั่วคราว',
      description: 'งบบุคลากรสำหรับจ้างงานชั่วคราว',
      ratePerStudent: 1000,
      category: 'บุคลากร',
    },
  ];

  for (const budgetHeadData of budgetHeads) {
    const existingBudgetHead = await budgetHeadRepository.findOne({
      where: {
        fiscalYearId: fiscalYear.id,
        code: budgetHeadData.code,
      },
    });

    if (!existingBudgetHead) {
      const budgetHead = budgetHeadRepository.create({
        ...budgetHeadData,
        fiscalYearId: fiscalYear.id,
        createdBy: 'system',
      });

      await budgetHeadRepository.save(budgetHead);
    }
  }
}

// Run the seed function
seed();
