import crypto from 'node:crypto';
import User from '../models/User.js';
import { escapeRegex } from '../utils/regex.js';
import { signAuthToken } from '../utils/jwt.js';

const generateToken = (id) => signAuthToken(id);

export const register = async (req, res) => {
  try {
    const { name, email, password, role, department, year, phone } = req.body;

    if (!name || !String(name).trim() || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const trimmedName = String(name).trim();

    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Public registration only permits student or organizer roles
    const assignedRole = role === 'organizer' ? 'organizer' : 'student';

    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password,
      role: assignedRole,
      department: department || 'Engineering',
      year: year || '3rd Year',
      phone: phone || '',
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        year: user.year,
        token,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, portalRole } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Strict credential verification for unauthorized portal access
    if (portalRole) {
      const normalizedPortal = portalRole.toLowerCase();
      if (normalizedPortal === 'admin' && user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          code: 'UNAUTHORIZED_ACCESS',
          message: `Access Denied: You do not have Administrator credentials. Your account is registered as '${user.role.toUpperCase()}'.`,
        });
      }

      if (normalizedPortal === 'organizer' && user.role !== 'organizer' && user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          code: 'UNAUTHORIZED_ACCESS',
          message: `Access Denied: You do not have Organizer credentials. Your account is registered as '${user.role.toUpperCase()}'.`,
        });
      }

      if (normalizedPortal === 'student' && user.role !== 'student') {
        return res.status(403).json({
          success: false,
          code: 'UNAUTHORIZED_ACCESS',
          message: `Access Denied: This account is registered as '${user.role.toUpperCase()}'. Please use the ${user.role.toUpperCase()} login portal.`,
        });
      }
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        year: user.year,
        phone: user.phone,
        avatar: user.avatar,
        token,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const demoLogin = async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({
        success: false,
        message: 'Demo login is disabled in production',
      });
    }

    const { role } = req.body;
    const targetRole = ['admin', 'organizer', 'student'].includes(role) ? role : 'organizer';
    
    let user = await User.findOne({ role: targetRole });
    if (!user) {
      const demoPassword = process.env.DEMO_USER_PASSWORD || crypto.randomBytes(12).toString('hex');
      const demoData = {
        admin: { name: 'Campus Admin', email: 'admin@eventra.edu', password: demoPassword, role: 'admin', department: 'Administration' },
        organizer: { name: 'Alex Rivera (ACM Lead)', email: 'organizer@eventra.edu', password: demoPassword, role: 'organizer', department: 'Computer Science' },
        student: { name: 'Sam Taylor', email: 'student@eventra.edu', password: demoPassword, role: 'student', department: 'Information Technology' },
      };
      user = await User.create(demoData[targetRole]);
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        year: user.year,
        phone: user.phone,
        interests: user.interests || [],
        token,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyInterests = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('interests');
    res.json({
      success: true,
      data: user?.interests || [],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateMyInterests = async (req, res) => {
  try {
    const { interests } = req.body;
    if (!Array.isArray(interests)) {
      return res.status(400).json({ success: false, message: 'Interests must be an array of strings' });
    }

    const sanitizedInterests = [
      ...new Set(
        interests
          .map((item) => String(item || '').trim())
          .filter(Boolean)
      ),
    ].slice(0, 20);

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { interests: sanitizedInterests },
      { new: true, runValidators: true }
    ).select('interests');

    res.json({
      success: true,
      message: 'Interests updated successfully',
      data: user.interests,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const searchStudents = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query || query.trim().length < 2) {
      return res.json({ success: true, data: [] });
    }

    const escapedQuery = escapeRegex(query.trim());
    const users = await User.find({
      _id: { $ne: req.user._id },
      $or: [
        { name: { $regex: escapedQuery, $options: 'i' } },
        { email: { $regex: escapedQuery, $options: 'i' } },
        { department: { $regex: escapedQuery, $options: 'i' } },
      ],
    })
      .select('name email department year avatar')
      .limit(10);

    res.json({
      success: true,
      data: users,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required',
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user || !(await user.matchPassword(currentPassword))) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

