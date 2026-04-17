const fs = require('fs');
const path = require('path');
const todosPath = path.join(__dirname, '../todos.json');

const getTodos = () => {
    const data = fs.readFileSync(todosPath, 'utf8');
    return JSON.parse(data);
};

const saveTodos = (todos) => {
    fs.writeFileSync(todosPath, JSON.stringify(todos, null, 2));
}

const getUserEmail = (req) => {
    return req.headers['x-user-email'] || req.query.userEmail || req.body.userEmail;
};

exports.getAllTodos = (req, res) => {
    const userEmail = getUserEmail(req);
    if (!userEmail) {
        return res.status(401).json({ message: "Login required" });
    }

    const todos = getTodos();
    const userTodos = todos.filter(todo => todo.userEmail === userEmail);
    res.json(userTodos);
}

exports.createTodo = (req, res) => {
    const userEmail = getUserEmail(req);
    if (!userEmail) {
        return res.status(401).json({ message: "Login required" });
    }

    const { task, title, description } = req.body;
    const finalTask = task || title;

    if (!finalTask) {
        return res.status(400).json({ message: "Task is required" });
    }

    const todos = getTodos();
    const newTodo = {
        id: Date.now(),
        task: finalTask,
        description: description || "",
        userEmail
    };
    todos.push(newTodo);
    saveTodos(todos);
    res.status(201).json(newTodo);
}

exports.updateTodo = (req, res) => {
    const userEmail = getUserEmail(req);
    if (!userEmail) {
        return res.status(401).json({ message: "Login required" });
    }

    const { id } = req.params;
    const { task, title, description } = req.body;
    const finalTask = task || title;

    const todos = getTodos();
    const todoIndex = todos.findIndex(t => t.id == id);
    if (todoIndex === -1) {
        return res.status(404).json({ message: "Todo not found" });
    }
    if (todos[todoIndex].userEmail !== userEmail) {
        return res.status(403).json({ message: "Not allowed" });
    }

    if (finalTask) todos[todoIndex].task = finalTask;
    if (description) todos[todoIndex].description = description;
    saveTodos(todos);
    res.json(todos[todoIndex]);
}

exports.deleteTodo = (req, res) => {
    const userEmail = getUserEmail(req);
    if (!userEmail) {
        return res.status(401).json({ message: "Login required" });
    }

    const { id } = req.params;
    const todos = getTodos();
    const todoIndex = todos.findIndex(t => t.id == id);
    if (todoIndex === -1) {
        return res.status(404).json({ message: "Todo not found" });
    }
    if (todos[todoIndex].userEmail !== userEmail) {
        return res.status(403).json({ message: "Not allowed" });
    }
    todos.splice(todoIndex, 1);
    saveTodos(todos);
    res.json({ message: "Todo deleted successfully" });
}


