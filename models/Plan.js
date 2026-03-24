const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location: {
    name: {
      type: String,
      required: true
    },
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    }
  },
  dateTime: {
    date: {
      type: String,
      required: true
    },
    time: {
      type: String,
      required: true
    }
  },
  tags: [{
    type: String,
    enum: ['Casual', 'Dating', 'Friends', 'Nightlife', 'Outdoors', 'Sports', 'Movie', 'Dining']
  }],
  privacy: {
    whoCanJoin: {
      type: String,
      enum: ['Anyone', 'Women', 'Men'],
      default: 'Anyone'
    },
    ageRange: {
      min: { type: Number, default: 18 },
      max: { type: Number, default: 65 }
    }
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  maxParticipants: {
    type: Number,
    default: 10
  },
  image: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Plan', planSchema);
