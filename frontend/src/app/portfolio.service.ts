import { Injectable } from '@angular/core';

export interface Project {
  id: number;
  title: string;
  description: string;
  techStack: string[];
  imageUrl: string;
  demoUrl: string;
}

@Injectable({ providedIn: 'root' })
export class PortfolioService {
  private readonly projects: Project[] = [
    {
      id: 1,
      title: 'OnlyMall',
      description: 'Marketplace de comercios locales: cada negocio publica su catálogo y recibe pedidos por WhatsApp.',
      techStack: ['Angular', '.NET', 'PostgreSQL'],
      imageUrl: 'projects/onlymall.png',
      demoUrl: 'https://onlymall-omega.vercel.app/'
    },
    {
      id: 2,
      title: 'AcademiaDigital',
      description: 'Gestión educativa para el ITSC (Instituto Técnico Superior Córdoba). Proyecto de tesis desarrollado en equipo.',
      techStack: ['Angular', '.NET', 'SQL Server'],
      imageUrl: 'projects/academia.png',
      demoUrl: 'https://itsc.dryvn.org/auth/signin'
    },
    {
      id: 3,
      title: 'PuntoRPM',
      description: 'Gestión para casas de repuestos: punto de venta, stock, caja, clientes y cobros con Mercado Pago.',
      techStack: ['Angular', '.NET', 'PostgreSQL'],
      imageUrl: 'projects/puntorpm.png',
      demoUrl: 'https://punto-rpm-eight.vercel.app/login'
    },
    {
      id: 4,
      title: 'Olympus Gym',
      description: 'Portal para un gimnasio: socios, membresías con pago online, rutinas y foro de la comunidad.',
      techStack: ['Angular', '.NET', 'PostgreSQL'],
      imageUrl: 'projects/olympus.png',
      demoUrl: 'https://olympus-gym-blue.vercel.app/login'
    }
  ];

  getProjects(): Project[] {
    return this.projects;
  }
}
