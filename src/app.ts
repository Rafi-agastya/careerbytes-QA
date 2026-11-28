import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import passport from './config/passport';
import authRoutes from './routes/authRoutes';
import trendingSkillsRoutes from './routes/trendingSkillsRoutes';
import skillAssessmentRoutes from './routes/skillAssessmentRoutes';

import careerRoadmapRoutes from './routes/careerRoadmapRoutes';
import rolesRoutes from './routes/rolesRoutes';
import dailyMissionRoutes from './routes/dailyMissionRoutes';

import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger';

const app = express();

app.use((req, res, next) => {
  const allowedOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});
app.use(express.json());
app.use(passport.initialize()); // Tanpa passport.session() karena JWT

//setup Swagger UI untuk dokumentasi API
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authRoutes);
app.use('/api/trending-skills', trendingSkillsRoutes);
app.use('/api/skill-assessment', skillAssessmentRoutes);
app.use('/api/career-roadmap', careerRoadmapRoutes);
app.use('/api/roles', rolesRoutes);
app.use('/api/daily-mission', dailyMissionRoutes);


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on PORT ${PORT}`);
});
