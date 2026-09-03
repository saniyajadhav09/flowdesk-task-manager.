/**
  Factory that returns middleware restricting a route to the given roles.
  Usage: router.delete('/:id', protect, authorize('admin', 'manager'), ...)
  Must run after `protect`, since it relies on req.user being set.
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      throw new Error('Not authorized, no user context');
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403);
      throw new Error(
        `Role '${req.user.role}' is not permitted to perform this action`
      );
    }

    next();
  };
};

module.exports = { authorize };
