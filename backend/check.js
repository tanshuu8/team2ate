import mongoose from 'mongoose';
import User from './models/User.js';
import Connection from './models/Connection.js';
import Profile from './models/Profile.js';

mongoose.connect('mongodb+srv://team2ateUser:Team2ate%40123@cluster0.jfsnio7.mongodb.net/team2ate').then(async () => {
    const userId = "69da1b021212e26b8a45f85e"; // carry
    const connections = await Connection.find({
      $or: [{ senderId: userId }, { receiverId: userId }],
      status: 'accepted',
    })
      .populate('senderId', 'name email')
      .populate('receiverId', 'name email');

    // Format output to return the opposite party's info easily
    const teammateIds = [];
    const formattedConnections = connections.map(conn => {
      const isSender = conn.senderId._id.toString() === userId.toString();
      const teammate = isSender ? conn.receiverId : conn.senderId;
      if (teammate && teammate._id) teammateIds.push(teammate._id);
      
      return {
        connectionId: conn._id,
        connectedSince: conn.updatedAt,
        teammate,
      };
    });

    const profiles = await Profile.find({ userId: { $in: teammateIds } });
    const profileMap = {};
    profiles.forEach(p => { profileMap[p.userId.toString()] = p; });

    const enrichedConnections = formattedConnections.map(conn => {
      if (conn.teammate && conn.teammate._id) {
        const p = profileMap[conn.teammate._id.toString()];
        const tObj = conn.teammate.toObject ? conn.teammate.toObject() : conn.teammate;
        if (p) {
          conn.teammate = {
            ...tObj,
            college: p.college,
            branch: p.branch,
            year: p.year,
            skills: p.skills,
            domain: p.domain
          };
        } else {
          conn.teammate = tObj;
        }
      }
      return conn;
    });

    console.log(JSON.stringify(enrichedConnections, null, 2));
    process.exit(0);
});
