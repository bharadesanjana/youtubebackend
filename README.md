# 🌟 Social Media Platform

A modern, feature-rich social media web application built with Node.js, Express, MongoDB, and beautiful UI using Tailwind CSS.

![Platform Preview](https://img.shields.io/badge/Status-Live-success)
![Node.js](https://img.shields.io/badge/Node.js-v14+-green)
![MongoDB](https://img.shields.io/badge/MongoDB-v4+-brightgreen)

## ✨ Features

### 🔐 Authentication & Security
- ✅ Secure user registration and login
- ✅ JWT-based authentication with httpOnly cookies
- ✅ Password hashing with bcrypt (10 rounds)
- ✅ Input validation using express-validator
- ✅ Environment-based configuration
- ✅ Protected routes with middleware

### 👤 User Profiles
- ✅ Customizable user profiles with bio
- ✅ Profile picture upload (up to 5MB)
- ✅ View your own profile and other users' profiles
- ✅ Edit profile information
- ✅ Follower/Following counts (ready for implementation)
- ✅ User statistics (posts, followers, following)

### 📝 Posts & Content
- ✅ Create posts with text content
- ✅ Upload images with posts
- ✅ Delete your own posts
- ✅ View all posts in feed
- ✅ View user-specific posts on profiles
- ✅ Real-time post creation and deletion

### ❤️ Social Interactions
- ✅ Like/unlike posts with AJAX
- ✅ Real-time like counter updates
- ✅ Visual feedback on interactions
- ✅ Post engagement tracking

### 🎨 Modern UI/UX
- ✅ Beautiful gradient backgrounds
- ✅ Responsive design for all devices
- ✅ Card-based layout with hover effects
- ✅ Smooth animations and transitions
- ✅ Font Awesome icons throughout
- ✅ Profile avatars with fallback to UI Avatars
- ✅ Image previews before upload
- ✅ Clean, intuitive navigation

## 🚀 Live Demo

**Access the live application here:** 
🔗 [https://3000-ilga66soaipj73p0jri4f-2b54fc91.sandbox.novita.ai](https://3000-ilga66soaipj73p0jri4f-2b54fc91.sandbox.novita.ai)

## 📸 Screenshots

### Registration Page
Beautiful gradient design with form validation

### Feed Page
Card-based timeline with all user posts

### Profile Page
User profile with posts, stats, and edit functionality

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling

### Authentication & Security
- **JWT** (jsonwebtoken) - Token-based authentication
- **bcrypt** - Password hashing
- **express-validator** - Input validation
- **cookie-parser** - Cookie handling

### File Uploads
- **Multer** - File upload middleware
- Supports images up to 5MB
- Image formats: JPEG, JPG, PNG, GIF, WebP

### Frontend
- **EJS** - Templating engine
- **Tailwind CSS** - Utility-first CSS framework
- **Font Awesome** - Icon library
- **Vanilla JavaScript** - For AJAX interactions

## 📦 Installation

### Prerequisites
- Node.js v14 or higher
- MongoDB v4 or higher
- npm or yarn

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/bharadesanjana/youtubebackend.git
   cd youtubebackend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/miniproject
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   NODE_ENV=development
   ```

4. **Start MongoDB**
   ```bash
   mongod
   ```

5. **Run the application**
   ```bash
   node app.js
   ```

6. **Access the application**
   
   Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## 📁 Project Structure

```
youtubebackend/
├── models/
│   ├── user.js          # User schema and model
│   └── post.js          # Post schema and model
├── views/
│   ├── index.ejs        # Registration page
│   ├── login.ejs        # Login page
│   ├── feed.ejs         # Main feed/timeline
│   ├── profile.ejs      # User profile page
│   └── edit-profile.ejs # Edit profile page
├── uploads/             # User uploaded images (created automatically)
├── public/              # Static files directory
│   ├── css/
│   └── js/
├── app.js               # Main application file
├── .env                 # Environment variables (not in git)
├── .gitignore          # Git ignore file
├── package.json         # Project dependencies
└── README.md           # This file
```

## 🔒 Security Features

1. **Password Security**
   - Passwords hashed with bcrypt (10 salt rounds)
   - Never stored in plain text

2. **JWT Authentication**
   - Secure token-based authentication
   - HttpOnly cookies prevent XSS attacks
   - 7-day token expiration
   - Secret key stored in environment variables

3. **Input Validation**
   - Email validation and normalization
   - Password minimum length (6 characters)
   - Username minimum length (3 characters)
   - Age validation (13-120)
   - Content length limits

4. **File Upload Security**
   - File size limit (5MB)
   - File type validation (images only)
   - Unique filename generation

5. **Authorization**
   - Protected routes with middleware
   - Users can only delete their own posts
   - Users can only edit their own profiles

## 🎯 API Endpoints

### Authentication
- `GET /` - Registration page
- `POST /register` - Register new user
- `GET /login` - Login page
- `POST /login` - Login user
- `GET /logout` - Logout user

### Posts
- `GET /feed` - View all posts (protected)
- `POST /post` - Create new post (protected)
- `POST /like/:postid` - Like/unlike post (protected)
- `POST /delete/:postid` - Delete post (protected)

### Profile
- `GET /profile` - View own profile (protected)
- `GET /profile/:username` - View user profile (protected)
- `GET /edit-profile` - Edit profile page (protected)
- `POST /update-profile` - Update profile (protected)

## 🔄 What's Next? (Phase 2 & 3)

### Phase 2: Social Features
- [ ] Follow/Unfollow users
- [ ] Personalized newsfeed (posts from followed users)
- [ ] User search and discovery
- [ ] Comments on posts
- [ ] Real-time notifications with Socket.io

### Phase 3: Advanced Features
- [ ] Password reset via email
- [ ] Two-factor authentication (2FA)
- [ ] Post sharing/reposting
- [ ] Hashtags and trending topics
- [ ] Direct messaging
- [ ] Stories feature (24-hour posts)
- [ ] Dark/Light theme toggle
- [ ] Infinite scroll
- [ ] Post editing
- [ ] Video upload support

## 🐛 Known Issues

- MongoDB connection error handling could be improved
- No forgot password functionality yet
- No email verification on registration
- Profile pictures stored locally (consider cloud storage)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License.

## 👨‍💻 Author

**Bharade Sanjana**
- GitHub: [@bharadesanjana](https://github.com/bharadesanjana)
- Repository: [youtubebackend](https://github.com/bharadesanjana/youtubebackend)

## 🙏 Acknowledgments

- Tailwind CSS for the amazing utility-first CSS framework
- Font Awesome for the beautiful icons
- MongoDB for the flexible NoSQL database
- Express.js community for the robust framework

---

⭐ **Star this repo if you found it helpful!** ⭐

Made with ❤️ by Bharade Sanjana
