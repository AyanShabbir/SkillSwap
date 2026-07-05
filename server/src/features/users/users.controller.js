// features/users/users.controller.js

const userQueries = require('./users.queries');
const skillQueries = require('../skills/skills.queries');

const usersController = {
  // GET /api/users/:id — public profile page
  getProfile: async (req, res) => {
    const [profile, offers, reviews] = await Promise.all([
      userQueries.getPublicProfile(req.params.id),
      skillQueries.findOffersByUser(req.params.id),
      userQueries.getUserReviews(req.params.id),
    ]);

    if (!profile) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ profile, offers, reviews });
  },

  // PATCH /api/users/me/profile
  updateProfile: async (req, res) => {
    const { displayName, bio, avatarUrl, neighborhood, city, state } = req.body;

    const updated = await userQueries.updateProfile(req.user.id, {
      displayName, bio, avatarUrl, neighborhood, city, state,
    });

    res.json({ user: updated });
  },

  // PATCH /api/users/me/location
  // Called when the user grants location permission in the browser
  updateLocation: async (req, res) => {
    const { longitude, latitude, neighborhood, city, state } = req.body;

    if (!longitude || !latitude) {
      return res.status(400).json({ error: 'longitude and latitude are required.' });
    }

    const updated = await userQueries.updateLocation(req.user.id, {
      longitude: parseFloat(longitude),
      latitude:  parseFloat(latitude),
      neighborhood,
      city,
      state,
    });

    res.json({ user: updated });
  },
};

module.exports = usersController;