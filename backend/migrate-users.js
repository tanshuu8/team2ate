import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Find users missing isOnboarded field or with isOnboarded = false
    // who already have a profile (meaning they completed onboarding before this field existed)
    const profiles = await mongoose.connection.db.collection('profiles').find({}).toArray();
    const onboardedUserIds = profiles.map(p => p.userId);

    if (onboardedUserIds.length > 0) {
      const result = await mongoose.connection.db.collection('users').updateMany(
        { _id: { $in: onboardedUserIds } },
        { $set: { isOnboarded: true } }
      );
      console.log(`✅ Updated ${result.modifiedCount} existing users to isOnboarded: true`);
    } else {
      console.log('No profiles found — no users to update.');
    }

    // Also set isOnboarded: false for users who don't have the field at all (and no profile)
    const result2 = await mongoose.connection.db.collection('users').updateMany(
      { isOnboarded: { $exists: false } },
      { $set: { isOnboarded: false } }
    );
    console.log(`Set isOnboarded: false on ${result2.modifiedCount} users without the field`);

    // Show final state
    const allUsers = await mongoose.connection.db.collection('users').find({}, { projection: { name: 1, email: 1, isOnboarded: 1 } }).toArray();
    console.log('\nAll users:');
    allUsers.forEach(u => console.log(`  ${u.name} (${u.email}) → isOnboarded: ${u.isOnboarded}`));

    await mongoose.disconnect();
    console.log('\nDone!');
  } catch (err) {
    console.error('Migration error:', err.message);
    process.exit(1);
  }
};

run();
