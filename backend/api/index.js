const serverlessHandler = require('../dist/serverless').default;

module.exports = async function handler(req, res) {
  return serverlessHandler(req, res);
};
