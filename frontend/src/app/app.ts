import { Component, inject, signal } from '@angular/core';
import { PortfolioService, Project } from './portfolio.service';

@Component({ selector: 'app-root', templateUrl: './app.html', styleUrl: './app.css' })
export class App {
  private readonly portfolio = inject(PortfolioService);
  protected readonly projects = signal<Project[]>(this.portfolio.getProjects());
  protected readonly menuOpen = signal(false);
  protected readonly contactMenuOpen = signal(false);
}
