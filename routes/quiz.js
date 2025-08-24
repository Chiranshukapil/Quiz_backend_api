const express = require('express');
const router = express.Router();
const Question = require('../models/Question');

// Get quiz questions
router.get('/quiz', async (req, res) => {
  try {
    const { limit = 10, category, difficulty } = req.query;
    
    let filter = {};
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    
    const questions = await Question.find(filter).limit(parseInt(limit));
    
    // Keep the is_correct field for frontend styling
    const quizQuestions = questions.map(q => ({
      _id: q._id,
      description: q.description,
      options: q.options, // Keep the full options with is_correct
      category: q.category,
      difficulty: q.difficulty,
      detailed_solution: q.detailed_solution
    }));
    
    res.json({
      title: "Quiz Challenge",
      questions: quizQuestions
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Check answers
router.post('/quiz/check', async (req, res) => {
  try {
    const { answers } = req.body; // [{ questionId, selectedOptionId }]
    
    const results = [];
    let score = 0;
    
    for (let answer of answers) {
      const question = await Question.findById(answer.questionId);
      const correctOption = question.options.find(opt => opt.is_correct);
      const selectedOption = question.options.find(opt => opt.id === answer.selectedOptionId);
      const isCorrect = selectedOption && selectedOption.is_correct;
      
      if (isCorrect) score++;
      
      results.push({
        question: question.description,
        userAnswer: selectedOption ? selectedOption.description : 'No answer',
        correctAnswer: correctOption.description,
        isCorrect,
        solution: question.detailed_solution
      });
    }
    
    res.json({
      score,
      totalQuestions: answers.length,
      percentage: ((score / answers.length) * 100).toFixed(2),
      results
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add new question
router.post('/questions', async (req, res) => {
  try {
    const question = new Question(req.body);
    await question.save();
    res.status(201).json({ message: 'Question added successfully', id: question._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Seed sample data with 10 questions
router.post('/seed', async (req, res) => {
  try {
    await Question.deleteMany({});
    
    const sampleQuestions = [
      {
        description: "Which method adds an element to the end of an array in JavaScript?",
        options: [
          { id: 1, description: "push()", is_correct: true },
          { id: 2, description: "pop()", is_correct: false },
          { id: 3, description: "shift()", is_correct: false },
          { id: 4, description: "unshift()", is_correct: false }
        ],
        detailed_solution: "**push()** method adds one or more elements to the end of an array and returns the new length of the array.",
        category: "JavaScript",
        difficulty: "Easy"
      },
      {
        description: "What does CSS stand for?",
        options: [
          { id: 1, description: "Computer Style Sheets", is_correct: false },
          { id: 2, description: "Cascading Style Sheets", is_correct: true },
          { id: 3, description: "Creative Style Sheets", is_correct: false },
          { id: 4, description: "Colorful Style Sheets", is_correct: false }
        ],
        detailed_solution: "**CSS** stands for *Cascading Style Sheets*. It describes how HTML elements are to be displayed on screen, paper, or in other media.",
        category: "CSS",
        difficulty: "Easy"
      },
      {
        description: "Which command is used to create a new directory in Linux?",
        options: [
          { id: 1, description: "mkdir", is_correct: true },
          { id: 2, description: "rmdir", is_correct: false },
          { id: 3, description: "ls", is_correct: false },
          { id: 4, description: "cd", is_correct: false }
        ],
        detailed_solution: "**mkdir** (make directory) command is used to create new directories in Linux filesystem.",
        category: "Linux",
        difficulty: "Easy"
      },
      {
        description: "What is the correct way to declare a state variable in React using hooks?",
        options: [
          { id: 1, description: "const [state, setState] = useState()", is_correct: true },
          { id: 2, description: "var state = useState()", is_correct: false },
          { id: 3, description: "let state = useHook()", is_correct: false },
          { id: 4, description: "const state = createState()", is_correct: false }
        ],
        detailed_solution: "**useState** is the correct React hook for declaring state variables in functional components. It returns an array with the current state value and a setter function.",
        category: "React",
        difficulty: "Medium"
      },
      {
        description: "Which HTTP method is typically used to update an entire resource?",
        options: [
          { id: 1, description: "GET", is_correct: false },
          { id: 2, description: "POST", is_correct: false },
          { id: 3, description: "PUT", is_correct: true },
          { id: 4, description: "DELETE", is_correct: false }
        ],
        detailed_solution: "**PUT** method is used to update an entire resource. It replaces the entire resource with the new data provided in the request.",
        category: "General",
        difficulty: "Medium"
      },
      {
        description: "What is the purpose of package.json in a Node.js project?",
        options: [
          { id: 1, description: "To store application data", is_correct: false },
          { id: 2, description: "To manage project dependencies and metadata", is_correct: true },
          { id: 3, description: "To configure the database", is_correct: false },
          { id: 4, description: "To define API routes", is_correct: false }
        ],
        detailed_solution: "**package.json** is a manifest file that contains metadata about the Node.js project, including dependencies, scripts, version information, and other project configuration.",
        category: "Node.js",
        difficulty: "Easy"
      },
      {
        description: "Which CSS property is used to make text bold?",
        options: [
          { id: 1, description: "font-weight", is_correct: true },
          { id: 2, description: "text-bold", is_correct: false },
          { id: 3, description: "font-style", is_correct: false },
          { id: 4, description: "text-weight", is_correct: false }
        ],
        detailed_solution: "**font-weight** property specifies the weight (boldness) of the font. Common values include normal, bold, bolder, lighter, or numeric values from 100 to 900.",
        category: "CSS",
        difficulty: "Easy"
      },
      {
        description: "What does the '==' operator do in JavaScript?",
        options: [
          { id: 1, description: "Compares values with type coercion", is_correct: true },
          { id: 2, description: "Compares values without type coercion", is_correct: false },
          { id: 3, description: "Assigns a value to a variable", is_correct: false },
          { id: 4, description: "Checks if two variables are the same object", is_correct: false }
        ],
        detailed_solution: "The **'=='** operator performs loose equality comparison with type coercion, meaning it converts operands to the same type before comparing. Use **'==='** for strict equality without type coercion.",
        category: "JavaScript",
        difficulty: "Medium"
      },
      {
        description: "Which HTML tag is used to create a hyperlink?",
        options: [
          { id: 1, description: "<link>", is_correct: false },
          { id: 2, description: "<a>", is_correct: true },
          { id: 3, description: "<href>", is_correct: false },
          { id: 4, description: "<url>", is_correct: false }
        ],
        detailed_solution: "The **<a>** (anchor) tag is used to create hyperlinks in HTML. The 'href' attribute specifies the URL of the page the link goes to.",
        category: "HTML",
        difficulty: "Easy"
      },
      {
        description: "What is the purpose of Git in software development?",
        options: [
          { id: 1, description: "To compile code", is_correct: false },
          { id: 2, description: "To manage version control and track changes", is_correct: true },
          { id: 3, description: "To deploy applications", is_correct: false },
          { id: 4, description: "To test code quality", is_correct: false }
        ],
        detailed_solution: "**Git** is a distributed version control system that tracks changes in source code during software development. It allows multiple developers to collaborate and maintains a complete history of project changes.",
        category: "General",
        difficulty: "Easy"
      }
    ];
    
    await Question.insertMany(sampleQuestions);
    res.json({ 
      message: 'Sample data added successfully',
      count: sampleQuestions.length,
      categories: [...new Set(sampleQuestions.map(q => q.category))]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
