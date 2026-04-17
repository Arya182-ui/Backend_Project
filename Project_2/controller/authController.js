const fs = require('fs');
const path = require('path');
const bycrypt = require('bcrypt');

const usersPath = path.join(__dirname, '../users.json');

const getUsers = () => {
    const data = fs.readFileSync(usersPath, 'utf8');
    return JSON.parse(data);
};

const saveUsers = (users) => {
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
};

exports.signup = (req, res) => {
    const { name , email, password  } = req.body;
    if (!email || !password || !name) {
        return res.status(400).json({ message: "All fields So fill Name Email and  are required" });
    }

    const users = getUsers();
    const userExists = users.find(u => u.email === email);

    if (userExists) {
        return res.status(400).json({ message: "User already exists" });
    }

    bycrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) {
            return res.status(500).json({ message: "Error hashing password" });
        }

        users.push({ name, email, password: hashedPassword });
        saveUsers(users);

        res.status(201).json({ message: "User created successfully" });
    });
};

exports.login = (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: "email and password are required" });
    }

    const users = getUsers();
    const user = users.find(u => u.email === email);

    if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
    }

    bycrypt.compare(password, user.password, (err, isMatch) => {
        if (err) {
            return res.status(500).json({ message: "Error comparing passwords" });
        }

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        res.status(200).json({
            message: "Login successful",
            user: { name: user.name, email: user.email }
        });
    });
};
