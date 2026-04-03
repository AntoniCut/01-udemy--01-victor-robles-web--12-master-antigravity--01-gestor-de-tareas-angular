import { Component, signal, Inject, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { ProfileService } from '../services/profile.service';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
    template: `
    <div class="flex min-h-screen w-full bg-background">
      <!-- Sidebar -->
      <aside class="hidden lg:flex flex-col h-screen w-64 bg-surface-container-low py-8 space-y-4 sticky top-0 border-r border-outline-variant/20">
        <div class="px-8 mb-10">
          <h1 class="text-[2.4rem] font-black font-headline text-on-background"> Gestor Tareas </h1>
          <p class="text-[1.1rem] text-on-surface-variant uppercase tracking-widest font-bold">Management Suite</p>
        </div>
        <nav class="flex-1 flex flex-col gap-2">
          <a routerLink="/dashboard" routerLinkActive="bg-surface text-primary font-semibold border-r-4 border-primary" [routerLinkActiveOptions]="{exact: true}" class="flex items-center px-8 py-4 text-on-surface-variant hover:bg-surface/50 transition-all duration-300 text-[1.4rem]">
            <span class="material-symbols-outlined mr-4 text-[2.4rem]">dashboard</span>
            <span>Dashboard</span>
          </a>
          <a routerLink="/profile" routerLinkActive="bg-surface text-primary font-semibold border-r-4 border-primary" class="flex items-center px-8 py-4 text-on-surface-variant hover:bg-surface/50 transition-all duration-300 text-[1.4rem]">
            <span class="material-symbols-outlined mr-4 text-[2.4rem]">settings</span>
            <span>Profile</span>
          </a>
        </nav>
        
        <!-- Dark Mode Toggle -->
        <button (click)="toggleTheme()" class="flex items-center px-8 py-4 text-on-surface-variant hover:bg-surface/50 transition-all duration-300 text-[1.4rem] mt-auto">
          <span class="material-symbols-outlined mr-4 text-[2.4rem]">{{ isDark() ? 'light_mode' : 'dark_mode' }}</span>
          <span>Theme: {{ isDark() ? 'Light' : 'Dark' }}</span>
        </button>

        <div class="px-6 mb-6">
          <button class="w-full bg-primary text-on-primary py-4 rounded-xl font-bold font-headline text-[1.4rem] active:scale-95 transition-transform flex items-center justify-center gap-2">
            <span class="material-symbols-outlined text-[2rem]">add</span>
            New Task
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 flex flex-col min-h-screen overflow-y-auto">
        <!-- Mobile Header -->
        <header class="lg:hidden flex justify-between items-center px-6 py-6 bg-surface-container-low sticky top-0 z-50 border-b border-outline-variant/20">
          <span class="text-[2.4rem] font-bold text-primary font-headline">Gestor Tareas</span>
          <div class="flex items-center gap-4">
            <button (click)="toggleTheme()" class="p-2 flex items-center justify-center rounded-full text-on-surface-variant bg-surface hover:bg-surface-dim transition-colors shadow-sm">
              <span class="material-symbols-outlined text-[2.4rem]">{{ isDark() ? 'light_mode' : 'dark_mode' }}</span>
            </button>
            <img [src]="profileService.profile().avatarUrl" alt="Profile" class="w-10 h-10 rounded-full object-cover border-2 border-surface"/>
          </div>
        </header>

        <div class="flex-1">
          <router-outlet></router-outlet>
        </div>
      </main>

      <!-- Mobile Nav -->
      <nav class="fixed bottom-0 left-0 w-full lg:hidden flex justify-around items-center px-6 pb-8 pt-4 bg-surface/90 backdrop-blur-md z-50 border-t border-outline-variant/20">
        <a routerLink="/dashboard" routerLinkActive="text-primary" [routerLinkActiveOptions]="{exact: true}" class="flex flex-col items-center justify-center text-on-surface-variant p-3 transition-colors">
          <span class="material-symbols-outlined text-[2.4rem]">dashboard</span>
          <span class="text-[1rem] font-body font-medium uppercase tracking-widest mt-1">Dash</span>
        </a>
        <button class="flex flex-col items-center justify-center bg-primary text-on-primary rounded-full p-4 -translate-y-6 shadow-lg active:scale-95 transition-transform">
          <span class="material-symbols-outlined text-[2.8rem]">add</span>
        </button>
        <a routerLink="/profile" routerLinkActive="text-primary" class="flex flex-col items-center justify-center text-on-surface-variant p-3 transition-colors">
          <span class="material-symbols-outlined text-[2.4rem]">account_circle</span>
          <span class="text-[1rem] font-body font-medium uppercase tracking-widest mt-1">Profile</span>
        </a>
      </nav>
    </div>
  `
})
export class LayoutComponent {
  isDark = signal(false);
  profileService = inject(ProfileService);

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      const storedTheme = localStorage.getItem('theme');
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      
      const shouldBeDark = storedTheme === 'dark' || (!storedTheme && prefersDark);
      this.isDark.set(shouldBeDark);
      this.applyTheme(shouldBeDark);
    }
  }

  toggleTheme() {
    const newTheme = !this.isDark();
    this.isDark.set(newTheme);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('theme', newTheme ? 'dark' : 'light');
      this.applyTheme(newTheme);
    }
  }

  private applyTheme(isDark: boolean) {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
}
