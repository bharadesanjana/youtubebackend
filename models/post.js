const mongoose = require('mongoose');

const postSchema = mongoose.Schema({
   user: {
       type: mongoose.Schema.Types.ObjectId,
       ref: 'user',
       required: true
   },
   content: {
       type: String,
       required: true,
       maxlength: 5000
   },
   image: {
       type: String,
       default: ''
   },
   likes: [{
       type: mongoose.Schema.Types.ObjectId,
       ref: 'user'
   }],
   date: {
       type: Date,
       default: Date.now
   }
});

module.exports = mongoose.model('post', postSchema);