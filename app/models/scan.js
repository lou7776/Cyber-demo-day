const mongoose = require('mongoose')

const findingSchema = mongoose.Schema({
  severity: String,
  resource: String,
  title: String,
  description: String,
  fix: String,
  status: { type: String, default: 'open' }
})

const scanSchema = mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: String,
  configType: String,
  findings: [findingSchema],
  createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model('Scan', scanSchema)