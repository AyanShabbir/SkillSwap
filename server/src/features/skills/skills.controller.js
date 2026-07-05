// features/skills/skills.controller.js

const skillQueries = require('./skills.queries');

function parseLocationFromQuery(query) {
  const longitude = parseFloat(query.longitude);
  const latitude  = parseFloat(query.latitude);

  if (isNaN(longitude) || isNaN(latitude)) return null;
  if (longitude < -180 || longitude > 180)  return null;
  if (latitude  < -90  || latitude  > 90)   return null;

  return { longitude, latitude };
}

const skillController = {

  // GET /api/skills/offers — location is optional; without it we return all results sorted by recency
  getOffersNearMe: async (req, res) => {
    const location = parseLocationFromQuery(req.query);

    const options = {
      ...(location || {}),
      radiusMiles: parseFloat(req.query.radius) || undefined,
      categoryId:  req.query.category  || undefined,
      searchText:  req.query.q         || undefined,
      limit:       Math.min(parseInt(req.query.limit) || 20, 50),
      offset:      parseInt(req.query.offset) || 0,
    };

    const offers = await skillQueries.findOffersNearLocation(options);
    res.json({ offers, count: offers.length });
  },

  getOfferById: async (req, res) => {
    const offer = await skillQueries.findOfferById(req.params.id);
    if (!offer) return res.status(404).json({ error: 'Skill offer not found.' });
    res.json({ offer });
  },

  getOffersByUser: async (req, res) => {
    const offers = await skillQueries.findOffersByUser(req.params.userId);
    res.json({ offers });
  },

  createOffer: async (req, res) => {
    const { categoryId, title, description, tags, availabilityType } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ error: 'Title and description are required.' });
    }

    const validTypes = ['local', 'remote', 'both'];
    if (availabilityType && !validTypes.includes(availabilityType)) {
      return res.status(400).json({ error: 'availabilityType must be "local", "remote", or "both".' });
    }

    const offer = await skillQueries.createOffer({
      userId: req.user.id,
      categoryId,
      title:            title.trim(),
      description:      description.trim(),
      tags:             Array.isArray(tags) ? tags : [],
      availabilityType: availabilityType || 'both',
    });

    res.status(201).json({ offer });
  },

  updateOffer: async (req, res) => {
    const { categoryId, title, description, tags, availabilityType } = req.body;
    const updated = await skillQueries.updateOffer(req.params.id, req.user.id, {
      categoryId, title, description, tags, availabilityType,
    });
    if (!updated) return res.status(404).json({ error: 'Skill offer not found.' });
    res.json({ offer: updated });
  },

  deleteOffer: async (req, res) => {
    const deleted = await skillQueries.deactivateOffer(req.params.id, req.user.id);
    if (!deleted) return res.status(404).json({ error: 'Skill offer not found.' });
    res.json({ message: 'Skill offer removed.' });
  },

  // GET /api/skills/requests — location optional
  getRequestsNearMe: async (req, res) => {
    const location = parseLocationFromQuery(req.query);

    const options = {
      ...(location || {}),
      radiusMiles: parseFloat(req.query.radius) || undefined,
      categoryId:  req.query.category  || undefined,
      searchText:  req.query.q         || undefined,
      limit:       Math.min(parseInt(req.query.limit) || 20, 50),
      offset:      parseInt(req.query.offset) || 0,
    };

    const requests = await skillQueries.findRequestsNearLocation(options);
    res.json({ requests, count: requests.length });
  },

  createRequest: async (req, res) => {
    const { categoryId, title, description, tags, offeringInExchange } = req.body;
    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ error: 'Title and description are required.' });
    }
    const request = await skillQueries.createRequest({
      userId: req.user.id,
      categoryId,
      title:              title.trim(),
      description:        description.trim(),
      tags:               Array.isArray(tags) ? tags : [],
      offeringInExchange: offeringInExchange?.trim() || null,
    });
    res.status(201).json({ request });
  },

  markRequestFulfilled: async (req, res) => {
    const fulfilled = await skillQueries.markRequestFulfilled(req.params.id, req.user.id);
    if (!fulfilled) return res.status(404).json({ error: 'Skill request not found.' });
    res.json({ message: 'Request marked as fulfilled.' });
  },

  getCategories: async (req, res) => {
    const categories = await skillQueries.getAllCategories();
    res.json({ categories });
  },
};

module.exports = skillController;