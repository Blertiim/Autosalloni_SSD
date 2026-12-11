const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Serveri po punon ne http://localhost:${PORT}`);
});
