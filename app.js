const express = require('express');
const app = express();
const userModel = require('./models/user');
const postModel = require('./models/post');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const user = require('./models/user');

app.set('view engine', 'ejs');
app.set('views', './views');
app.use(express.json());
app.use(express.urlencoded({extended: true }));
app.use(cookieParser());

app.get('/', (req, res) => {
    res.render("index");
});
app.get('/login', (req, res) => {
    res.render("login");
});
app.get('/profile',isLoggedIn , (req, res) => {
    console.log(req.user);
    res.render("login");
});



app.post('/register', async(req, res) => {
    let{email, password, name, age, username} = req.body;

    try {
        let user = await userModel.findOne({email});
        if(user) return res.status(500).send("User already registered");
        
        bcrypt.genSalt(10, (err, salt) => {
            bcrypt.hash(password, salt, async (err, hash) => {
                let user = await userModel.create({
                    email,
                    password: hash,
                    name,
                    age,
                    username
                });
                let token = jwt.sign({email: email, userid: user._id}, "shhhh");
                res.cookie('token', token);
                res.send('User registered successfully');
            });
        });
    } catch(err) {
        res.send(err.message);
    }
});
app.post('/login', async(req, res) => {
    let{email, password} = req.body;

    let user = await userModel.findOne({email});
    if(!user) return res.status(500).send("something went wrong");
        
    bcrypt.compare(password, user.password, function(err, result){
        if (result) {
            let token = jwt.sign({email: email, userid: user._id}, "shhhh");
            res.cookie('token', token);
            res.status(200).send("you can login");
        }
        else res.redirect('/login');
    });
});
app.get('/logout', (req, res) => {
    res.clearCookie('token', '');
    res.redirect("/login");
});

function isLoggedIn(req, res, next) {
    if(req.cookies.token==="") return res.redirect('you must be looged in');
    else{
        let data = jwt.verify(req.cookies.token, 'shhhh');
        req.user = data;
        next();
    }
    
}




app.listen(3000, () => {
    console.log('Server running on port 3000');
});