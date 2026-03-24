const Plan = require('../models/Plan');
const User = require('../models/User');

// Mock data for development/fallback
const mockPlans = [
  {
    _id: '1',
    title: 'Cafe hopping',
    description: 'Looking for someone to grab coffee and check out the new pastry shop downtown.',
    location: {
      name: 'Blue Bottle Coffee, Downtown',
      latitude: 51.5,
      longitude: -0.09
    },
    dateTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
    tags: ['Casual', 'Dating', 'Friends'],
    privacy: { whoCanJoin: 'Anyone', ageRange: { min: 18, max: 65 } },
    maxParticipants: 5,
    participants: [],
    creator: {
      _id: 'user1',
      name: 'Sarah',
      avatar: 'https://i.pravatar.cc/150?img=1'
    },
    image: 'https://via.placeholder.com/200x150?text=Coffee',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
  },
  {
    _id: '2',
    title: 'Movie night',
    description: 'New action movie showing at the cinema. Looking for company!',
    location: {
      name: 'AMC Cinema, Downtown',
      latitude: 51.51,
      longitude: -0.08
    },
    dateTime: new Date(Date.now() + 6 * 60 * 60 * 1000),
    tags: ['Movie', 'Friends'],
    privacy: { whoCanJoin: 'Anyone', ageRange: { min: 18, max: 50 } },
    maxParticipants: 4,
    participants: [],
    creator: {
      _id: 'user2',
      name: 'Mike',
      avatar: 'https://i.pravatar.cc/150?img=2'
    },
    image: 'https://via.placeholder.com/200x150?text=Movies',
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000)
  },
  {
    _id: '3',
    title: 'Morning jog',
    description: 'Let\'s run together in the park! Easy pace, all levels welcome.',
    location: {
      name: 'Central Park',
      latitude: 51.505,
      longitude: -0.1
    },
    dateTime: new Date(Date.now() + 12 * 60 * 60 * 1000),
    tags: ['Running', 'Athletics', 'Friends'],
    privacy: { whoCanJoin: 'Anyone', ageRange: { min: 18, max: 65 } },
    maxParticipants: 8,
    participants: [],
    creator: {
      _id: 'user3',
      name: 'Alex',
      avatar: 'https://i.pravatar.cc/150?img=3'
    },
    image: 'https://via.placeholder.com/200x150?text=Running',
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000)
  }
];

exports.createPlan = async (req, res) => {
  try {
    const { title, description, location, dateTime, tags, privacy, maxParticipants, image } = req.body;

    if (!title || !location || !dateTime) {
      return res.status(400).json({ 
        success: false,
        message: 'Please provide all required fields (title, location, dateTime)' 
      });
    }

    let normalizedDateTime = dateTime;
    if (typeof dateTime === 'string') {
      const parsed = new Date(dateTime);
      if (!Number.isNaN(parsed.getTime())) {
        normalizedDateTime = {
          date: parsed.toISOString().slice(0, 10),
          time: parsed.toTimeString().slice(0, 5)
        };
      }
    }

    if (!normalizedDateTime?.date || !normalizedDateTime?.time) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid date/time format. Please select a valid date and time.' 
      });
    }

    const plan = await Plan.create({
      title,
      description,
      location,
      dateTime: normalizedDateTime,
      tags: tags || [],
      privacy: privacy || { whoCanJoin: 'Anyone', ageRange: { min: 18, max: 65 } },
      maxParticipants: maxParticipants || 10,
      image,
      creator: req.userId,
      participants: [req.userId]
    });

    const populatedPlan = await plan.populate('creator', 'name avatar');
    res.status(201).json({
      success: true,
      message: 'Plan created successfully',
      plan: populatedPlan
    });
  } catch (error) {
    console.error('Create plan error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || 'Failed to create plan'
    });
  }
};

exports.getAllPlans = async (req, res) => {
  try {
    const { latitude, longitude, radius = 50 } = req.query;

    let query = {};

    if (latitude && longitude) {
      // Simple radius filter (in km)
      const radiusInDegrees = radius / 111;
      query = {
        'location.latitude': {
          $gte: latitude - radiusInDegrees,
          $lte: latitude + radiusInDegrees
        },
        'location.longitude': {
          $gte: longitude - radiusInDegrees,
          $lte: longitude + radiusInDegrees
        }
      };
    }

    const plans = await Plan.find(query)
      .populate('creator', 'name avatar')
      .populate('participants', 'name avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      plans
    });
  } catch (error) {
    console.error('Get all plans error:', error);
    // Always fallback to mock data on error
    console.log('Using mock data as fallback');
    return res.status(200).json({
      success: true,
      plans: mockPlans
    });
  }
};

exports.getPlanById = async (req, res) => {
  try {
    const plan = await Plan.findById(req.params.id)
      .populate('creator', 'name avatar email')
      .populate('participants', 'name avatar email');

    if (!plan) {
      return res.status(404).json({ 
        success: false,
        message: 'Plan not found' 
      });
    }

    res.status(200).json({
      success: true,
      plan
    });
  } catch (error) {
    console.error('Get plan by id error:', error);
    // Check if it's a mock data request
    const mockPlan = mockPlans.find(p => p._id === req.params.id);
    if (mockPlan) {
      return res.status(200).json({
        success: true,
        plan: mockPlan
      });
    }
    res.status(500).json({ 
      success: false,
      message: error.message || 'Failed to get plan'
    });
  }
};

exports.updatePlan = async (req, res) => {
  try {
    let plan = await Plan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({ 
        success: false,
        message: 'Plan not found' 
      });
    }

    if (plan.creator.toString() !== req.userId) {
      return res.status(403).json({ 
        success: false,
        message: 'Not authorized to update this plan' 
      });
    }

    plan = await Plan.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('creator', 'name avatar').populate('participants', 'name avatar');

    res.status(200).json({
      success: true,
      message: 'Plan updated successfully',
      plan
    });
  } catch (error) {
    console.error('Update plan error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || 'Failed to update plan'
    });
  }
};

exports.deletePlan = async (req, res) => {
  try {
    const plan = await Plan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({ 
        success: false,
        message: 'Plan not found' 
      });
    }

    if (plan.creator.toString() !== req.userId) {
      return res.status(403).json({ 
        success: false,
        message: 'Not authorized to delete this plan' 
      });
    }

    await Plan.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Plan deleted successfully'
    });
  } catch (error) {
    console.error('Delete plan error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || 'Failed to delete plan'
    });
  }
};

exports.joinPlan = async (req, res) => {
  try {
    console.log('Join plan request - User ID:', req.userId, 'Plan ID:', req.params.id);
    
    const plan = await Plan.findById(req.params.id);

    if (!plan) {
      console.log('Plan not found:', req.params.id);
      return res.status(404).json({ 
        success: false,
        message: 'Plan not found' 
      });
    }

    console.log('Plan found:', plan.title, 'Current participants:', plan.participants.length);

    const isAlreadyParticipant = plan.participants.some(
      p => p.toString() === req.userId
    );

    if (isAlreadyParticipant) {
      console.log('User already participant');
      // Get the current plan state with populated data
      const currentPlan = await Plan.findById(req.params.id)
        .populate('creator', 'name avatar')
        .populate('participants', 'name avatar');
      
      return res.status(200).json({ 
        success: true,
        alreadyJoined: true,
        message: 'You are already a participant in this plan',
        plan: currentPlan
      });
    }

    if (plan.participants.length >= plan.maxParticipants) {
      console.log('Plan is full');
      return res.status(400).json({ 
        success: false,
        message: 'This plan is full. Maximum participants reached.',
        maxParticipants: plan.maxParticipants,
        currentParticipants: plan.participants.length
      });
    }

    plan.participants.push(req.userId);
    await plan.save();
    console.log('User added to plan successfully');

    const updatedPlan = await Plan.findById(req.params.id)
      .populate('creator', 'name avatar')
      .populate('participants', 'name avatar');

    res.status(200).json({
      success: true,
      message: 'Successfully joined the plan',
      plan: updatedPlan
    });
  } catch (error) {
    console.error('Join plan error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      success: false,
      message: error.message || 'Failed to join plan',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

exports.leavePlan = async (req, res) => {
  try {
    const plan = await Plan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({ 
        success: false,
        message: 'Plan not found' 
      });
    }

    const isParticipant = plan.participants.some(
      p => p.toString() === req.userId
    );

    if (!isParticipant) {
      return res.status(400).json({ 
        success: false,
        message: 'You are not a participant in this plan' 
      });
    }

    if (plan.creator.toString() === req.userId) {
      return res.status(400).json({ 
        success: false,
        message: 'Plan creator cannot leave the plan. Please delete the plan instead.' 
      });
    }

    plan.participants = plan.participants.filter(p => p.toString() !== req.userId);
    await plan.save();

    const updatedPlan = await Plan.findById(req.params.id)
      .populate('creator', 'name avatar')
      .populate('participants', 'name avatar');

    res.status(200).json({
      success: true,
      message: 'Successfully left the plan',
      plan: updatedPlan
    });
  } catch (error) {
    console.error('Leave plan error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || 'Failed to leave plan',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};
