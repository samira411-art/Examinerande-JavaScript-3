module.exports = ({ env }) => ({
  'users-permissions': {
    config: {
      jwt: { expiresIn: '7d' },
      // Fält som användaren får skicka med vid registrering utöver standardfälten.
      register: { allowedFields: [] },
    },
  },
});
