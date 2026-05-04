const express = require('express');
const fs = require('fs');

const app = express();
app.use(express.json());

// 模拟数据库（用文件存）
const DATA_FILE = './users.json';

// 读取数据
function readUsers() {
    if (!fs.existsSync(DATA_FILE)) return [];
    return JSON.parse(fs.readFileSync(DATA_FILE));
}

// 写入数据
function writeUsers(users) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
}

// 注册
const bcrypt = require('bcryptjs');

app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    let users = readUsers();

    if (users.find(u => u.username === username)) {
        return res.send("用户已存在");
    }

    // 🔥 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    users.push({ username, password: hashedPassword });
    writeUsers(users);

    res.send("注册成功");
});

// 登录
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    let users = readUsers();

    const user = users.find(u => u.username === username);

    if (!user) return res.send("用户不存在");

    // 🔥 用 bcrypt 比较密码
    const isValid = bcrypt.compareSync(password, user.password);

    if (isValid) res.send("登录成功");
    else res.send("密码错误");
});

// 查询所有用户
app.get('/users', (req, res) => {
    res.json(readUsers());
});

// 删除用户
app.delete('/user/:username', (req, res) => {
    let users = readUsers();
    users = users.filter(u => u.username !== req.params.username);
    writeUsers(users);

    res.send("删除成功");
});

// 启动服务
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});