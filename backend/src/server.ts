import dotenv from 'dotenv';
dotenv.config();

const { default: app } = require('./app') as { default: import('express').Express };

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, '0.0.0.0', () => {
  console.log('PROXI-RIDE API listening on port ' + PORT);
});
