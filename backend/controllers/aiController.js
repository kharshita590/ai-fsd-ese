const fetch = require('node-fetch');
const Employee = require('../models/Employee');

// @desc  AI Recommendation for an employee
// @route POST /api/ai/recommend
// @access Private
const getRecommendation = async (req, res, next) => {
  try {
    const { employeeId } = req.body;

    let employee;
    if (employeeId) {
      employee = await Employee.findById(employeeId);
      if (!employee) {
        return res.status(404).json({ success: false, message: 'Employee not found' });
      }
    } else {
      // Use data from request body directly
      employee = req.body;
    }

    const prompt = `
You are an expert HR analyst. Based on the following employee data, provide a structured performance analysis:

Employee Details:
- Name: ${employee.name}
- Department: ${employee.department}
- Skills: ${Array.isArray(employee.skills) ? employee.skills.join(', ') : employee.skills}
- Performance Score: ${employee.performanceScore}/100
- Years of Experience: ${employee.experience}

Please provide:
1. **Promotion Recommendation**: Should this employee be promoted? Why or why not?
2. **Training Suggestions**: What specific skills or courses should they pursue?
3. **AI Feedback**: A personalized performance summary and actionable advice.
4. **Overall Verdict**: One of: "Promote Now", "Promote After Training", "Needs Improvement", or "At Risk"

Be concise, specific, and professional.
    `.trim();

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Employee AI Analytics',
      },
      body: JSON.stringify({
        model: 'openai/gpt-5.2',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 600,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({ success: false, message: 'AI service error', details: data });
    }

    const recommendation = data.choices?.[0]?.message?.content || 'No recommendation generated.';

    res.status(200).json({
      success: true,
      employee: employee.name || 'N/A',
      recommendation,
    });
  } catch (error) {
    next(error);
  }
};

// @desc  Rank all employees using AI
// @route GET /api/ai/rank
// @access Private
const rankEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find().sort({ performanceScore: -1 });

    if (!employees.length) {
      return res.status(404).json({ success: false, message: 'No employees found' });
    }

    const employeeList = employees
      .map(
        (e, i) =>
          `${i + 1}. ${e.name} | Dept: ${e.department} | Score: ${e.performanceScore}/100 | Exp: ${e.experience}yrs | Skills: ${e.skills.join(', ')}`
      )
      .join('\n');

    const prompt = `
You are an HR analytics expert. Here are all employees ranked by performance score:

${employeeList}

Please provide:
1. Top 3 candidates for immediate promotion with reasons
2. Employees who need urgent training/improvement
3. Overall team health summary (2-3 sentences)

Be concise and data-driven.
    `.trim();

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Employee AI Analytics',
      },
      body: JSON.stringify({
        model: 'mistralai/mistral-7b-instruct:free',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 500,
      }),
    });

    const data = await response.json();
    const analysis = data.choices?.[0]?.message?.content || 'No analysis generated.';

    res.status(200).json({
      success: true,
      rankedEmployees: employees,
      aiAnalysis: analysis,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRecommendation, rankEmployees };
