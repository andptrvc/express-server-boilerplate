import express from 'express';
import logger from '../lib/logger.js';
// import { authenticate } from '../middleware/auth.js';

const router = express.Router();

/**
 * Example route file
 * 
 * This is a template showing how to structure routes.
 * Copy this file and modify it for your specific routes.
 */

// GET /api/example
router.get('/', async (req, res, next) => {
  try {
    logger.info('Example route accessed');
    
    res.json({
      message: 'This is an example route',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/example/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    logger.info({ id }, 'Example route with ID accessed');
    
    res.json({
      id,
      message: `Example resource with ID: ${id}`,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/example
// Uncomment authenticate middleware when auth is implemented
// router.post('/', authenticate, async (req, res, next) => {
router.post('/', async (req, res, next) => {
  try {
    const { body } = req;
    
    logger.info({ body }, 'Example POST request');
    
    // TODO: Validate request body
    // TODO: Process the request
    // TODO: Save to database if needed
    
    res.status(201).json({
      message: 'Resource created',
      data: body,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/example/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { body } = req;
    
    logger.info({ id, body }, 'Example PUT request');
    
    res.json({
      id,
      message: 'Resource updated',
      data: body,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/example/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    logger.info({ id }, 'Example DELETE request');
    
    res.json({
      id,
      message: 'Resource deleted',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
