const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Business = require('../models/Business');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/business/register
// @desc    Register a new business
// @access  Private
router.post(
  '/register',
  protect,
  [
    body('businessName').trim().notEmpty().withMessage('Business name is required'),
    body('businessType').isIn(['retail', 'wholesale', 'service', 'manufacturing', 'other'])
      .withMessage('Invalid business type'),
    body('registrationNumber').notEmpty().withMessage('Registration number is required'),
    body('address.street').notEmpty().withMessage('Street address is required'),
    body('address.city').notEmpty().withMessage('City is required'),
    body('address.state').notEmpty().withMessage('State is required'),
    body('address.zipCode').notEmpty().withMessage('Zip code is required'),
    body('contactInfo.email').isEmail().withMessage('Valid business email is required'),
    body('contactInfo.phone').notEmpty().withMessage('Business phone is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    try {
      // Check if business already exists for this user
      const existingBusiness = await Business.findOne({ user: req.user._id });
      if (existingBusiness) {
        return res.status(400).json({
          success: false,
          message: 'You have already registered a business'
        });
      }

      // Check if registration number already exists
      const regNumberExists = await Business.findOne({
        registrationNumber: req.body.registrationNumber
      });
      if (regNumberExists) {
        return res.status(400).json({
          success: false,
          message: 'Business with this registration number already exists'
        });
      }

      const business = await Business.create({
        user: req.user._id,
        ...req.body
      });

      res.status(201).json({
        success: true,
        data: business
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: 'Server error during business registration'
      });
    }
  }
);

// @route   GET /api/business/my-business
// @desc    Get current user's business
// @access  Private
router.get('/my-business', protect, async (req, res) => {
  try {
    const business = await Business.findOne({ user: req.user._id }).populate(
      'user',
      'name email phone'
    );

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'No business found for this user'
      });
    }

    res.json({
      success: true,
      data: business
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/business/update
// @desc    Update business details
// @access  Private
router.put('/update', protect, async (req, res) => {
  try {
    let business = await Business.findOne({ user: req.user._id });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found'
      });
    }

    // Don't allow updating certain fields
    delete req.body.user;
    delete req.body.status;
    delete req.body.createdAt;

    business = await Business.findByIdAndUpdate(
      business._id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      data: business
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error during update'
    });
  }
});

// @route   GET /api/business/all
// @desc    Get all businesses (Admin only)
// @access  Private/Admin
router.get('/all', protect, authorize('admin'), async (req, res) => {
  try {
    const businesses = await Business.find().populate('user', 'name email phone');

    res.json({
      success: true,
      count: businesses.length,
      data: businesses
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/business/:id/status
// @desc    Update business status (Admin only)
// @access  Private/Admin
router.put('/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const business = await Business.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found'
      });
    }

    res.json({
      success: true,
      data: business
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
