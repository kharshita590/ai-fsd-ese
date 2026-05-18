const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  addEmployee,
  getEmployees,
  getEmployee,
  updateEmployee,
  deleteEmployee,
  searchEmployees,
} = require('../controllers/employeeController');
const { protect } = require('../middleware/auth');

const employeeValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('department').notEmpty().withMessage('Department is required'),
  body('skills').isArray({ min: 1 }).withMessage('At least one skill is required'),
  body('performanceScore')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Performance score must be 0–100'),
  body('experience').isFloat({ min: 0 }).withMessage('Experience must be a positive number'),
];

router.use(protect); // All routes protected

router.get('/search', searchEmployees);
router.route('/').get(getEmployees).post(employeeValidation, addEmployee);
router.route('/:id').get(getEmployee).put(updateEmployee).delete(deleteEmployee);

module.exports = router;
