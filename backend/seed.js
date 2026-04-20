// seed.js — Seed initial users into the database
// Run with: node seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Club = require('./models/Club');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing users
    await User.deleteMany({});
    await Club.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create sample clubs
    const clubs = await Club.insertMany([
      {
        name: 'Technical Club',
        department: 'Computer Science',
        description: 'Fostering innovation and technical excellence among students through coding, hackathons, and workshops.',
        president: 'Arjun Sharma',
        contact: '+91 98765 43210',
        email: 'techclub@college.edu',
      },
      {
        name: 'Cultural Club',
        department: 'Arts & Humanities',
        description: 'Celebrating diversity and creativity through dance, music, drama, and cultural events.',
        president: 'Priya Patel',
        contact: '+91 87654 32109',
        email: 'cultural@college.edu',
      },
      {
        name: 'Sports Club',
        department: 'Physical Education',
        description: 'Promoting sportsmanship and physical fitness through various indoor and outdoor sports activities.',
        president: 'Rahul Verma',
        contact: '+91 76543 21098',
        email: 'sports@college.edu',
      },
    ]);

    console.log(`✅ Created ${clubs.length} clubs`);

    // Create users
    const users = [
      {
        name: 'Super Admin',
        email: 'admin@college.edu',
        password: 'admin123',
        role: 'superadmin',
      },
      {
        name: 'AIM Club Admin',
        email: 'aimclub@college.edu',
        password: 'aim123',
        role: 'clubadmin',
        club: clubs[0]._id,
      },
      {
        name: 'Came Club Admin',
        email: 'came@college.edu',
        password: 'came123',
        role: 'clubadmin',
        club: clubs[1]._id,
      },
      {
        name: 'Sports Club Admin',
        email: 'sports@college.edu',
        password: 'sports123',
        role: 'clubadmin',
        club: clubs[2]._id,
      },
    ];

    for (const userData of users) {
      await User.create(userData);
    }

    console.log('✅ Users created:');
    console.log('   Super Admin  → admin@college.edu     / admin123');
    console.log('   AIM Admin   → aimclub@college.edu  / aim123');
    console.log('   Came Admin → came@college.edu / came123');
    console.log('   Sports Admin → sports@college.edu    / sports123');
    console.log('\n🎉 Seed completed successfully!');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seed();
