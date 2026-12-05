const inuLiveData = require("./inuLiveDataService.cjs");

function getInuCampusDirectReply(rawQuery) {
  return inuLiveData.getInuCampusDirectReply(rawQuery);
}

async function answerCampusQuery(query, options = {}) {
  return await inuLiveData.answerCampusQuery(query, options);
}

module.exports = {
  getInuCampusDirectReply,
  answerCampusQuery
};
