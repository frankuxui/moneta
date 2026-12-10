import { Router } from 'express';
import { z } from 'zod';
import { savingsPlanInput } from '@moneta/shared';
import { confirmSavingsCell, getSavingsPlan } from './service.js';

export const savingsPlanRouter = Router();
savingsPlanRouter.get('/', async (req, res) => {
  z.object({}).strict().parse(req.query);
  res.json(await getSavingsPlan());
});
savingsPlanRouter.post('/confirm', async (req, res) => {
  const { number } = savingsPlanInput.parse(req.body);
  res.json(await confirmSavingsCell(number));
});
