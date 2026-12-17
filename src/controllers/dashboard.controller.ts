
import { Request, Response } from 'express';
import { DashboardService } from '../services/dashboard.service';

export class DashboardController {
  constructor(
    private dashboardService: DashboardService
  ) {}

  async obterResumo(_req: Request, res: Response) {
    const resumo = await this.dashboardService.obterResumo();

    return res.status(200).json(resumo);
  }
}
