const { sequelize, User } = require('./models');
const bcrypt = require('bcrypt');

async function seed() {
  await sequelize.sync({ force: true });
  
  const hashedPassword = await bcrypt.hash('rotikeju98', 10);
  
  await User.create({
    username: 'nodeuser',
    password: hashedPassword,
    fullName: 'Node JS User',
    area: 'Jakarta Selatan'
  });

  await User.create({
    username: 'admin',
    password: hashedPassword,
    fullName: 'Admin FBB',
    area: 'National'
  });

  console.log('Database seeded!');
  process.exit();
}

seed();
