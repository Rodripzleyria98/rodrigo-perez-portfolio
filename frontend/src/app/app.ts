import { Component, computed, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ParticleStage } from './particle-stage';
import { PortfolioService, Project } from './portfolio.service';

@Component({ selector: 'app-root', imports: [ParticleStage], templateUrl: './app.html', styleUrl: './app.css' })
export class App {
  private readonly portfolio = inject(PortfolioService);
  protected readonly projects = signal<Project[]>(this.portfolio.getProjects());
  protected readonly selected = signal<Project>(this.projects()[0]);
  private readonly sanitizer = inject(DomSanitizer);
  // Las URLs salen de la lista fija de PortfolioService, nunca de datos del usuario.
  protected readonly previewUrl = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(this.selected().demoUrl));

  protected select(project: Project, preview: HTMLElement): void {
    this.selected.set(project);
    preview.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }

  protected readonly menuOpen = signal(false);
  protected readonly contactMenuOpen = signal(false);
}
