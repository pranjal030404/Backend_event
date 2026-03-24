require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/planning-app');

    console.log('✅ Connected to MongoDB');

    // Check if superadmin exists
    const existingSuperAdmin = await User.findOne({ email: 'superadmin@example.com' });
    if (existingSuperAdmin) {
      console.log('⚠️  Superadmin already exists!');
      console.log(`📧 Email: ${existingSuperAdmin.email}`);
      console.log(`👤 Name: ${existingSuperAdmin.name}`);
      console.log(`🔐 Role: ${existingSuperAdmin.role}`);
    } else {
      // Create superadmin user
      const superadmin = new User({
        name: 'Super Admin',
        email: 'superadmin@example.com',
        password: 'SuperAdmin@123', // Will be hashed by the schema
        avatar: 'https://i.pravatar.cc/150?img=10',
        bio: 'Application Administrator',
        role: 'superadmin'
      });

      await superadmin.save();
      console.log('✅ Superadmin created successfully!');
      console.log(`📧 Email: ${superadmin.email}`);
      console.log(`👤 Name: ${superadmin.name}`);
      console.log(`🔐 Role: ${superadmin.role}`);
      console.log(`\n🔑 Login Credentials:`);
      console.log(`   Email: superadmin@example.com`);
      console.log(`   Password: SuperAdmin@123`);
    }

    // Create test users
    const testEmail = 'user@example.com';
    const existingUser = await User.findOne({ email: testEmail });
    if (!existingUser) {
      const testUser = new User({
        name: 'Test User',
        email: testEmail,
        password: 'Test@123',
        avatar: 'https://i.pravatar.cc/150?img=5',
        bio: 'Test User Account',
        role: 'user'
      });

      await testUser.save();
      console.log(`\n✅ Test user created successfully!`);
      console.log(`📧 Email: ${testUser.email}`);
      console.log(`🔑 Password: Test@123`);
    } else {
      console.log(`\n⚠️  Test user already exists!`);
    }

    console.log('\n✅ Seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
