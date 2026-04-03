import { Component, signal, inject, PLATFORM_ID, Inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ProfileService, UserProfile } from '../services/profile.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-[100rem] mx-auto px-6 lg:px-12 py-12 lg:py-16 pb-32 lg:pb-16">
      <!-- Header -->
      <div class="mb-16">
        <h2 class="text-[4rem] lg:text-[5.6rem] font-extrabold font-headline text-on-background mb-4 tracking-tight leading-none">Ajustes de Perfil</h2>
        <p class="text-[1.6rem] text-on-surface-variant max-w-[60rem] leading-relaxed">Personaliza tu identidad digital dentro de StudioTask. Estos cambios se reflejarán en todo el espacio de trabajo.</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <!-- Form Section -->
        <section class="lg:col-span-8">
          <div class="bg-surface-container-lowest p-8 lg:p-12 rounded-[2rem] border border-outline-variant/20 shadow-sm">
            <form class="flex flex-col gap-8" (submit)="$event.preventDefault(); saveProfile()">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div class="flex flex-col gap-3">
                  <label for="firstName" class="font-body font-bold text-[1.3rem] text-on-surface-variant tracking-wide uppercase">Nombre</label>
                  <input id="firstName" type="text" [value]="localProfile().firstName" (input)="updateField('firstName', $any($event.target).value)" class="w-full p-6 bg-surface-container-low border-none rounded-xl font-body text-[1.6rem] text-on-surface focus:bg-surface-container focus:ring-0 focus:border-b-2 focus:border-primary transition-all outline-none" required/>
                </div>
                <div class="flex flex-col gap-3">
                  <label for="lastName" class="font-body font-bold text-[1.3rem] text-on-surface-variant tracking-wide uppercase">Apellidos</label>
                  <input id="lastName" type="text" [value]="localProfile().lastName" (input)="updateField('lastName', $any($event.target).value)" class="w-full p-6 bg-surface-container-low border-none rounded-xl font-body text-[1.6rem] text-on-surface focus:bg-surface-container focus:ring-0 focus:border-b-2 focus:border-primary transition-all outline-none" required/>
                </div>
              </div>

              <div class="flex flex-col gap-3">
                <label for="role" class="font-body font-bold text-[1.3rem] text-on-surface-variant tracking-wide uppercase">Rol o Puesto</label>
                <input id="role" type="text" [value]="localProfile().role" (input)="updateField('role', $any($event.target).value)" class="w-full p-6 bg-surface-container-low border-none rounded-xl font-body text-[1.6rem] text-on-surface focus:bg-surface-container focus:ring-0 focus:border-b-2 focus:border-primary transition-all outline-none" placeholder="Ej. Desarrollador Frontend"/>
              </div>

              <div class="flex flex-col gap-3">
                <label for="avatarUrl" class="font-body font-bold text-[1.3rem] text-on-surface-variant tracking-wide uppercase">URL de imagen de avatar</label>
                <div class="relative flex items-center">
                  <input id="avatarUrl" type="url" [value]="localProfile().avatarUrl" (input)="updateField('avatarUrl', $any($event.target).value)" class="w-full p-6 pr-16 bg-surface-container-low border-none rounded-xl font-body text-[1.6rem] text-on-surface focus:bg-surface-container focus:ring-0 focus:border-b-2 focus:border-primary transition-all outline-none" />
                  <span class="material-symbols-outlined absolute right-6 text-outline-variant text-[2.4rem]">link</span>
                </div>
                <p class="text-[1.2rem] text-on-surface-variant opacity-80 mt-1 italic">Se recomienda una imagen cuadrada de al menos 400x400px.</p>
              </div>

              <div class="flex flex-col gap-3">
                <label for="bio" class="font-body font-bold text-[1.3rem] text-on-surface-variant tracking-wide uppercase">Biografía Profesional</label>
                <textarea id="bio" [value]="localProfile().bio" (input)="updateField('bio', $any($event.target).value)" placeholder="Cuéntanos un poco sobre tu rol en el equipo..." class="w-full p-6 min-h-[16rem] resize-none bg-surface-container-low border-none rounded-xl font-body text-[1.6rem] text-on-surface focus:bg-surface-container focus:ring-0 focus:border-b-2 focus:border-primary transition-all outline-none"></textarea>
              </div>

              <div class="mt-4 flex justify-end">
                <button type="submit" 
                        class="px-12 py-5 rounded-full font-bold font-headline text-[1.6rem] transition-all shadow-sm flex items-center gap-3"
                        [class]="saveStatus() === 'saved' ? 'bg-tertiary text-on-tertiary' : 'bg-gradient-to-br from-primary to-primary-container text-on-primary hover:opacity-90 active:scale-95'">
                  @if(saveStatus() === 'saving') {
                    <span class="material-symbols-outlined text-[2.4rem] animate-spin">sync</span> Guardando...
                  } @else if(saveStatus() === 'saved') {
                    <span class="material-symbols-outlined text-[2.4rem]">check_circle</span> Guardado con éxito
                  } @else {
                    <span class="material-symbols-outlined text-[2.4rem]">save</span> Guardar Cambios
                  }
                </button>
              </div>
            </form>
          </div>
        </section>

        <!-- Sidebar Preview Section -->
        <aside class="lg:col-span-4 space-y-8">
          <!-- Identity Preview Card -->
          <div class="bg-surface-container-low rounded-[2rem] p-10 text-center border border-outline-variant/10">
            <div class="mb-8 relative inline-block">
              <img [src]="localProfile().avatarUrl || 'https://via.placeholder.com/150'" alt="Avatar" class="w-40 h-40 rounded-full object-cover border-4 border-surface-container-lowest shadow-sm mx-auto bg-surface-container-high" />
            </div>
            <h3 class="text-[2.4rem] font-bold font-headline text-on-surface mb-1">{{ localProfile().firstName }} {{ localProfile().lastName }}</h3>
            <p class="text-[1.4rem] text-on-surface-variant mb-8">{{ localProfile().role || 'Sin rol especificado' }}</p>
            <div class="flex justify-center gap-4">
              <div class="w-12 h-12 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm">
                <span class="material-symbols-outlined text-[2.2rem] text-primary">verified_user</span>
              </div>
              <div class="w-12 h-12 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm">
                <span class="material-symbols-outlined text-[2.2rem] text-primary">mail</span>
              </div>
            </div>
            
            @if(localProfile().bio) {
              <div class="mt-8 pt-8 border-t border-outline-variant/20 text-left">
                <p class="text-[1.4rem] text-on-surface-variant italic">"{{ localProfile().bio }}"</p>
              </div>
            }
          </div>

          <!-- Information Card -->
          <div class="bg-surface-container-highest/40 rounded-[2rem] p-8 border border-outline-variant/10">
            <h4 class="text-[1.2rem] font-bold text-primary uppercase tracking-widest mb-6 font-body">Seguridad de la Cuenta</h4>
            <ul class="space-y-6">
              <li class="flex items-center justify-between">
                <span class="text-[1.4rem] text-on-surface-variant font-medium">Autenticación 2FA</span>
                <span class="text-[1.2rem] font-bold text-tertiary bg-tertiary-container/10 px-3 py-1 rounded-full">ACTIVADO</span>
              </li>
              <li class="flex items-center justify-between border-t border-outline-variant/20 pt-6">
                <span class="text-[1.4rem] text-on-surface-variant font-medium">Último Acceso</span>
                <span class="text-[1.3rem] text-on-surface-variant opacity-80">Hace 2 horas</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  `
})
export class ProfileComponent {
  profileService = inject(ProfileService);
  
  // Create a local mutable copy for the form
  localProfile = signal<UserProfile>(this.profileService.profile());
  saveStatus = signal<'idle' | 'saving' | 'saved'>('idle');
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    
    // Sync local form state if service updates
    this.localProfile.set(this.profileService.profile());
  }

  updateField(field: keyof UserProfile, value: string) {
    this.saveStatus.set('idle');
    this.localProfile.update(p => ({ ...p, [field]: value }));
  }

  saveProfile() {
    if (!this.isBrowser) return;

    this.saveStatus.set('saving');
    
    setTimeout(() => {
      this.profileService.updateProfile(this.localProfile());
      this.saveStatus.set('saved');
      
      setTimeout(() => {
        if (this.saveStatus() === 'saved') {
          this.saveStatus.set('idle');
        }
      }, 3000);
    }, 400);
  }
}
