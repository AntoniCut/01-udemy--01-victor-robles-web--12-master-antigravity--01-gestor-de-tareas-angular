import { Component, signal, computed, effect, PLATFORM_ID, Inject, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ProfileService } from '../services/profile.service';

interface Task {
  id: string;
  title: string;
  priority: string;
  due: string;
  completed: boolean;
  isEditing?: boolean;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-[120rem] mx-auto px-6 lg:px-12 py-12 lg:py-16 pb-32 lg:pb-16">
      <!-- Header -->
      <div class="mb-16">
        <h1 class="text-[4rem] lg:text-[4.8rem] font-bold font-headline text-on-surface mb-4 tracking-tight flex items-center gap-6">
          Dashboard
          <img [src]="profileService.profile().avatarUrl" alt="Profile" class="w-14 h-14 lg:w-16 lg:h-16 rounded-full object-cover shadow-sm border-2 border-outline/30"/>
        </h1>
        <p class="text-[1.6rem] font-medium font-body text-on-surface-variant opacity-80">Welcome back. You have {{ pendingTasksCount() }} tasks pending for today.</p>
      </div>

      <!-- Task Input Section -->
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-16">
        <div class="lg:col-span-3 bg-surface-container-low rounded-[2rem] p-8 lg:p-12">
          <form class="flex flex-col gap-8" (submit)="$event.preventDefault()">
            <div class="relative">
              <input #taskInput type="text" (keyup.enter)="addTask(taskInput.value); taskInput.value = ''" placeholder="¿Qué hay que hacer hoy?" class="w-full bg-transparent border-b-2 border-outline-variant focus:border-primary text-[2.4rem] lg:text-[3.2rem] font-medium py-4 outline-none transition-colors placeholder:opacity-40 text-on-surface font-headline" required minlength="3" />
            </div>
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div class="flex gap-4">
                <button type="button" class="flex items-center gap-2 px-6 py-3 rounded-full border border-outline-variant text-[1.4rem] hover:bg-surface-container-high transition-colors text-on-surface-variant font-medium">
                  <span class="material-symbols-outlined text-[2rem]">calendar_today</span>
                  Hoy
                </button>
                <button type="button" class="flex items-center gap-2 px-6 py-3 rounded-full border border-outline-variant text-[1.4rem] hover:bg-surface-container-high transition-colors text-on-surface-variant font-medium">
                  <span class="material-symbols-outlined text-[2rem]">flag</span>
                  Prioridad
                </button>
              </div>
              <button type="button" (click)="addTask(taskInput.value); taskInput.value = ''" class="bg-gradient-to-br from-primary to-primary-container text-on-primary px-10 py-4 rounded-full font-bold text-[1.4rem] hover:opacity-90 active:scale-95 transition-all shadow-sm">
                Añadir Tarea
              </button>
            </div>
          </form>
        </div>
        
        <div class="hidden lg:flex flex-col justify-center items-center bg-secondary-container/10 rounded-[2rem] p-8 text-center border border-secondary-container/20">
          <span class="text-[4.8rem] font-black text-secondary font-headline leading-none mb-2">{{ completionRate() }}%</span>
          <span class="text-[1.2rem] font-bold uppercase tracking-widest text-secondary opacity-80">Completion Rate</span>
        </div>
      </div>

      <!-- Filters -->
      <div class="flex gap-4 mb-8 border-b border-outline-variant/30 pb-4 overflow-x-auto">
        <button 
          (click)="setFilter('all')" 
          [class.bg-primary]="filter() === 'all'" [class.text-on-primary]="filter() === 'all'"
          [class.bg-surface-container-low]="filter() !== 'all'" [class.text-on-surface]="filter() !== 'all'"
          class="flex items-center gap-3 px-8 py-3 rounded-full text-[1.4rem] font-bold transition-all whitespace-nowrap hover:opacity-80 hover:scale-[1.02] active:scale-95">
          <span class="material-symbols-outlined text-[2rem]">format_list_bulleted</span>
          Todas
        </button>
        <button 
          (click)="setFilter('pending')" 
          [class.bg-primary]="filter() === 'pending'" [class.text-on-primary]="filter() === 'pending'"
          [class.bg-surface-container-low]="filter() !== 'pending'" [class.text-on-surface]="filter() !== 'pending'"
          class="flex items-center gap-3 px-8 py-3 rounded-full text-[1.4rem] font-bold transition-all whitespace-nowrap hover:opacity-80 hover:scale-[1.02] active:scale-95">
          <span class="material-symbols-outlined text-[2rem]">pending_actions</span>
          Pendientes
        </button>
        <button 
          (click)="setFilter('completed')" 
          [class.bg-primary]="filter() === 'completed'" [class.text-on-primary]="filter() === 'completed'"
          [class.bg-surface-container-low]="filter() !== 'completed'" [class.text-on-surface]="filter() !== 'completed'"
          class="flex items-center gap-3 px-8 py-3 rounded-full text-[1.4rem] font-bold transition-all whitespace-nowrap hover:opacity-80 hover:scale-[1.02] active:scale-95">
          <span class="material-symbols-outlined text-[2rem]">task_alt</span>
          Completadas
        </button>
      </div>

      <!-- Task List -->
      <div class="space-y-6">
        @for (task of filteredTasks(); track task.id) {
          <div 
            class="bg-surface-container-lowest hover:bg-surface-bright transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between p-8 rounded-[1.5rem] border border-outline-variant/20 shadow-sm group"
            [class.opacity-60]="task.completed">
            <div class="flex items-start sm:items-center gap-6 mb-4 sm:mb-0 w-full">
              <label class="relative flex items-center cursor-pointer mt-1 sm:mt-0 flex-shrink-0">
                <input type="checkbox" class="peer hidden" [checked]="task.completed" (change)="toggleTaskStatus(task.id)" />
                <div class="w-10 h-10 border-2 border-outline rounded-xl peer-checked:bg-primary peer-checked:border-primary flex items-center justify-center transition-all cursor-pointer">
                  <span class="material-symbols-outlined text-white text-[2rem] scale-0 peer-checked:scale-100 transition-transform">check</span>
                </div>
              </label>
              
              <div class="flex-1 min-w-0 pr-4">
                <input #editInput type="text" [value]="task.title" 
                       [class.hidden]="!task.isEditing"
                       (blur)="saveEdit(task.id, editInput.value)" 
                       (keyup.enter)="saveEdit(task.id, editInput.value)"
                       (keyup.escape)="cancelEdit(task.id)"
                       class="w-full bg-surface-container-high border-b-2 border-primary text-[2rem] font-bold text-on-surface font-headline leading-tight px-3 py-2 outline-none rounded-t-lg transition-colors" />

                <h3 [class.hidden]="task.isEditing"
                  class="text-[2rem] font-bold text-on-surface font-headline leading-tight transition-all truncate"
                  [class.line-through]="task.completed">
                  {{ task.title }}
                </h3>

                <div class="flex items-center gap-4 mt-2">
                  <span 
                    class="text-[1.1rem] uppercase tracking-widest font-bold"
                    [class.text-primary]="task.priority === 'Importante'"
                    [class.text-on-surface-variant]="task.priority !== 'Importante'">
                    {{ task.priority }}
                  </span>
                  <span class="text-[1.3rem] text-on-surface-variant opacity-60">Due: {{ task.due }}</span>
                </div>
              </div>
            </div>
            
            <div class="flex items-center gap-2 self-end sm:self-auto sm:opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" [class.opacity-100]="task.isEditing">
              <button [class.hidden]="task.isEditing" (click)="startEdit(task.id); editInput.focus()" class="p-4 rounded-full hover:bg-surface-container-high transition-colors text-on-surface-variant" title="Editar">
                <span class="material-symbols-outlined text-[2.4rem]">edit</span>
              </button>
              
              <button [class.hidden]="!task.isEditing" (click)="saveEdit(task.id, editInput.value)" class="p-4 rounded-full hover:bg-surface-container-high transition-colors text-primary" title="Guardar">
                <span class="material-symbols-outlined text-[2.4rem]">save</span>
              </button>
              
              <button (click)="deleteTask(task.id)" class="p-4 rounded-full hover:bg-error-container text-error transition-colors" title="Eliminar">
                <span class="material-symbols-outlined text-[2.4rem]">delete</span>
              </button>
            </div>
          </div>
        } @empty {
          <div class="text-center py-16 bg-surface-container-low rounded-[2rem] border border-outline-variant/20">
            <span class="material-symbols-outlined text-[6rem] text-on-surface-variant opacity-40 mb-4">task</span>
            <h3 class="text-[2.4rem] font-bold text-on-surface font-headline mb-2">No hay tareas</h3>
            <p class="text-[1.6rem] text-on-surface-variant">Disfruta tu tiempo libre o comienza a añadir nuevas tareas.</p>
          </div>
        }
      </div>
    </div>
  `
})
export class DashboardComponent {
  tasks = signal<Task[]>([]);
  filter = signal<'all' | 'pending' | 'completed'>('all');
  
  profileService = inject(ProfileService);
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    
    if (this.isBrowser) {
      const storedTasks = localStorage.getItem('tasks_v1');
      if (storedTasks) {
        try {
          this.tasks.set(JSON.parse(storedTasks));
        } catch (e) {
          console.error("Error parsing tasks from local storage", e);
        }
      } else {
        // Tareas por defecto si es la primera vez
        this.tasks.set([
          { id: '1', title: 'Finalizar prototipo editorial', priority: 'Importante', due: 'Hoy, 18:00', completed: false },
          { id: '2', title: 'Reunión de curaduría de archivos', priority: 'Planned', due: 'Mañana, 10:00', completed: false },
          { id: '3', title: 'Revisar métricas semanales', priority: 'Normal', due: 'Hoy, 15:00', completed: true }
        ]);
      }
    }

    effect(() => {
      const currentTasks = this.tasks();
      if (this.isBrowser) {
        const tasksToSave = currentTasks.map(t => ({ ...t, isEditing: undefined }));
        localStorage.setItem('tasks_v1', JSON.stringify(tasksToSave));
      }
    });
  }

  filteredTasks = computed(() => {
    const currentTasks = this.tasks();
    const currentFilter = this.filter();
    
    if (currentFilter === 'pending') {
      return currentTasks.filter(t => !t.completed);
    }
    if (currentFilter === 'completed') {
      return currentTasks.filter(t => t.completed);
    }
    return currentTasks;
  });

  pendingTasksCount = computed(() => {
    return this.tasks().filter(t => !t.completed).length;
  });

  completionRate = computed(() => {
    const total = this.tasks().length;
    if (total === 0) return 0;
    const completed = this.tasks().filter(t => t.completed).length;
    return Math.round((completed / total) * 100);
  });

  setFilter(newFilter: 'all' | 'pending' | 'completed') {
    this.filter.set(newFilter);
  }

  toggleTaskStatus(id: string) {
    this.tasks.update(tasks => 
      tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    );
  }

  addTask(title: string) {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const newTask: Task = {
      id: Date.now().toString(),
      title: cleanTitle,
      priority: 'Normal',
      due: 'Hoy',
      completed: false
    };

    this.tasks.update(tasks => [newTask, ...tasks]);
  }

  deleteTask(id: string) {
    this.tasks.update(tasks => tasks.filter(t => t.id !== id));
  }

  startEdit(id: string) {
    this.tasks.update(tasks => 
      tasks.map(t => t.id === id ? { ...t, isEditing: true } : t)
    );
  }

  saveEdit(id: string, newTitle: string) {
    const cleanTitle = newTitle.trim();
    if (!cleanTitle) {
      return this.cancelEdit(id);
    }

    this.tasks.update(tasks => 
      tasks.map(t => t.id === id ? { ...t, title: cleanTitle, isEditing: false } : t)
    );
  }

  cancelEdit(id: string) {
    this.tasks.update(tasks => 
      tasks.map(t => t.id === id ? { ...t, isEditing: false } : t)
    );
  }
}
