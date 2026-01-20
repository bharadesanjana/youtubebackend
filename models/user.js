const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/miniproject')
    .then(() => console.log('✅ MongoDB connected successfully'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

const userSchema = mongoose.Schema({
    username: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true },
    age: { type: Number, min: 13 },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    profilePicture: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 500 },
    posts: [
        { type: mongoose.Schema.Types.ObjectId, ref: 'post' }
    ],
    followers: [
        { type: mongoose.Schema.Types.ObjectId, ref: 'user' }
    ],
    following: [
        { type: mongoose.Schema.Types.ObjectId, ref: 'user' }
    ],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('user', userSchema);