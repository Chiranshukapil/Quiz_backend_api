const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true
  },
  options: [{
    id: Number,
    description: String,
    is_correct: Boolean
  }],
  detailed_solution: String,
  category: {
    type: String,
    default: 'General'
  },
  difficulty: {
    type: String,
    default: 'Easy'
  }
});

module.exports = mongoose.model('Question', questionSchema);
