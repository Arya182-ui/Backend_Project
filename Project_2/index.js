const express = require('express');
const authRoutes = require('./routes/authRoutes');
const todoRoutes = require('./routes/todo');

const app = express();
const port = 3000;

app.use(express.static('frontend'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/auth', authRoutes);
app.use('/todos', todoRoutes);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
