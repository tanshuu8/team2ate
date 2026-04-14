const m = require('mongoose');
m.connect('mongodb+srv://team2ateUser:Team2ate%40123@cluster0.jfsnio7.mongodb.net/team2ate').then(async () => {
    const U = m.model('User', new m.Schema({}, {strict: false}));
    const P = m.model('Profile', new m.Schema({}, {strict: false}));
    const users = await U.find({name: {$in: ['rosh', 'tanshuu', 'pal', 'carry', 'anu']}});
    for(let u of users) {
        const p = await P.findOne({userId: u._id});
        console.log(u.name, '->', p ? p.college : 'No Profile');
    }
    process.exit(0);
});
