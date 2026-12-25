import { Injectable } from '@angular/core';

export interface Project {
  id: number;
  title: string;
  description: string;
  techStack: string[];
  demoUrl: string;
  repoUrl: string;
}

@Injectable({ providedIn: 'root' })
export class PortfolioService {
  private readonly projects: Project[] = [
    {
      id: 1,
      title: 'Sistema de gestión',
      description: 'Aplicación pensada para administrar clientes, ventas, stock o tareas internas con paneles claros y datos centralizados.',
      techStack: ['Angular', '.NET', 'SQL'],
      demoUrl: 'https://wa.me/5493517351204',
      repoUrl: 'https://wa.me/5493517351204'
    },
    {
      id: 2,
      title: 'Sitio web profesional',
      description: 'Presencia digital moderna, rápida y adaptable a celulares, preparada para comunicar servicios y captar consultas.',
      techStack: ['Angular', 'TypeScript', 'Responsive'],
      demoUrl: 'https://wa.me/5493517351204',
      repoUrl: 'https://wa.me/5493517351204'
    },
    {
      id: 3,
      title: 'Aplicación a medida',
      description: 'Herramienta personalizada creada alrededor de un proceso real, con mejoras funcionales y soporte continuo.',
      techStack: ['Frontend', 'API', 'Base de datos'],
      demoUrl: 'https://wa.me/5493517351204',
      repoUrl: 'https://wa.me/5493517351204'
    }
  ];

  getProjects(): Project[] {
    return this.projects;
  }
}
