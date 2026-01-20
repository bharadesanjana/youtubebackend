require('dotenv').config();
const express = require('express');
const app = express();
const userModel = require('./models/user');
const postModel = require('./models/post');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Multer configuration for image uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|gif|webp/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only image files are allowed!'));
    }
});

// Middleware
app.set('view engine', 'ejs');
app.set('views', './views');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static('uploads'));
app.use(express.static('public'));

// Authentication middleware
function isLoggedIn(req, res, next) {
    const token = req.cookies.token;
    
    if (!token || token === '') {
        return res.redirect('/login');
    }
    
    try {
        const data = jwt.verify(token, process.env.JWT_SECRET || 'shhhh');
        req.user = data;
        next();
    } catch(err) {
        res.clearCookie('token');
        return res.redirect('/login');
    }
}

// ==================== ROUTES ====================

// Home/Register page
app.get('/', (req, res) => {
    const token = req.cookies.token;
    if (token) {
        return res.redirect('/feed');
    }
    res.render('index');
});

// Login page
app.get('/login', (req, res) => {
    const token = req.cookies.token;
    if (token) {
        return res.redirect('/feed');
    }
    res.render('login');
});

// Feed page (main timeline)
app.get('/feed', isLoggedIn, async (req, res) => {
    try {
        const user = await userModel.findById(req.user.userid)
            .populate({
                path: 'posts',
                options: { sort: { date: -1 } },
                populate: { path: 'user', select: 'username name profilePicture' }
            });
        
        // Get all posts for feed
        const allPosts = await postModel.find()
            .sort({ date: -1 })
            .populate('user', 'username name profilePicture')
            .populate('likes', 'username');
        
        res.render('feed', { user, posts: allPosts });
    } catch(err) {
        console.error(err);
        res.status(500).send('Error loading feed');
    }
});

// User profile page
app.get('/profile', isLoggedIn, async (req, res) => {
    try {
        const user = await userModel.findById(req.user.userid)
            .populate({
                path: 'posts',
                options: { sort: { date: -1 } },
                populate: { path: 'likes', select: 'username' }
            });
        
        res.render('profile', { user, isOwnProfile: true });
    } catch(err) {
        console.error(err);
        res.status(500).send('Error loading profile');
    }
});

// View another user's profile
app.get('/profile/:username', isLoggedIn, async (req, res) => {
    try {
        const user = await userModel.findOne({ username: req.params.username })
            .populate({
                path: 'posts',
                options: { sort: { date: -1 } },
                populate: { path: 'likes', select: 'username' }
            });
        
        if (!user) {
            return res.status(404).send('User not found');
        }
        
        const isOwnProfile = user._id.toString() === req.user.userid;
        res.render('profile', { user, isOwnProfile });
    } catch(err) {
        console.error(err);
        res.status(500).send('Error loading profile');
    }
});

// Edit profile page
app.get('/edit-profile', isLoggedIn, async (req, res) => {
    try {
        const user = await userModel.findById(req.user.userid);
        res.render('edit-profile', { user });
    } catch(err) {
        console.error(err);
        res.status(500).send('Error loading edit profile');
    }
});

// Register user
app.post('/register', [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('username').isLength({ min: 3 }).trim(),
    body('name').notEmpty().trim(),
    body('age').optional().isInt({ min: 13, max: 120 })
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    
    let { email, password, name, age, username } = req.body;
    
    try {
        // Check if user exists
        let existingUser = await userModel.findOne({ $or: [{ email }, { username }] });
        if (existingUser) {
            return res.status(400).send('User with this email or username already exists');
        }
        
        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);
        
        // Create user
        let user = await userModel.create({
            email,
            password: hash,
            name,
            age,
            username
        });
        
        // Generate token
        let token = jwt.sign(
            { email: email, userid: user._id }, 
            process.env.JWT_SECRET || 'shhhh',
            { expiresIn: '7d' }
        );
        
        res.cookie('token', token, { 
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });
        
        res.redirect('/feed');
    } catch(err) {
        console.error(err);
        res.status(500).send('Error during registration: ' + err.message);
    }
});

// Login user
app.post('/login', [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    
    let { email, password } = req.body;
    
    try {
        let user = await userModel.findOne({ email });
        if (!user) {
            return res.status(401).send('Invalid email or password');
        }
        
        const result = await bcrypt.compare(password, user.password);
        
        if (result) {
            let token = jwt.sign(
                { email: email, userid: user._id }, 
                process.env.JWT_SECRET || 'shhhh',
                { expiresIn: '7d' }
            );
            
            res.cookie('token', token, { 
                httpOnly: true,
                maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
            });
            
            res.redirect('/feed');
        } else {
            res.status(401).send('Invalid email or password');
        }
    } catch(err) {
        console.error(err);
        res.status(500).send('Error during login');
    }
});

// Update profile
app.post('/update-profile', isLoggedIn, upload.single('profilePicture'), async (req, res) => {
    try {
        const { name, bio, age } = req.body;
        const updateData = { name, bio, age };
        
        if (req.file) {
            updateData.profilePicture = '/uploads/' + req.file.filename;
        }
        
        await userModel.findByIdAndUpdate(req.user.userid, updateData);
        res.redirect('/profile');
    } catch(err) {
        console.error(err);
        res.status(500).send('Error updating profile');
    }
});

// Create post
app.post('/post', isLoggedIn, upload.single('image'), [
    body('content').notEmpty().trim().isLength({ max: 5000 })
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    
    try {
        const { content } = req.body;
        const postData = {
            content,
            user: req.user.userid
        };
        
        if (req.file) {
            postData.image = '/uploads/' + req.file.filename;
        }
        
        let post = await postModel.create(postData);
        
        // Add post to user's posts array
        await userModel.findByIdAndUpdate(req.user.userid, {
            $push: { posts: post._id }
        });
        
        res.redirect('/feed');
    } catch(err) {
        console.error(err);
        res.status(500).send('Error creating post');
    }
});

// Like/Unlike post
app.post('/like/:postid', isLoggedIn, async (req, res) => {
    try {
        let post = await postModel.findById(req.params.postid);
        
        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }
        
        const userIndex = post.likes.indexOf(req.user.userid);
        
        if (userIndex === -1) {
            // Like the post
            post.likes.push(req.user.userid);
        } else {
            // Unlike the post
            post.likes.splice(userIndex, 1);
        }
        
        await post.save();
        res.json({ likes: post.likes.length, liked: userIndex === -1 });
    } catch(err) {
        console.error(err);
        res.status(500).json({ error: 'Error liking post' });
    }
});

// Delete post
app.post('/delete/:postid', isLoggedIn, async (req, res) => {
    try {
        let post = await postModel.findById(req.params.postid);
        
        if (!post) {
            return res.status(404).send('Post not found');
        }
        
        // Check if user owns the post
        if (post.user.toString() !== req.user.userid) {
            return res.status(403).send('Unauthorized');
        }
        
        // Delete image file if exists
        if (post.image) {
            const imagePath = path.join(__dirname, post.image);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }
        
        // Remove post from user's posts array
        await userModel.findByIdAndUpdate(req.user.userid, {
            $pull: { posts: post._id }
        });
        
        // Delete the post
        await postModel.findByIdAndDelete(req.params.postid);
        
        res.redirect('back');
    } catch(err) {
        console.error(err);
        res.status(500).send('Error deleting post');
    }
});

// Logout
app.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.redirect('/login');
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something went wrong!');
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📍 Local: http://localhost:${PORT}`);
});
