import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../../services';
import { User } from '../../models';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
})
export class LayoutComponent implements OnInit {
  currentUser = signal<User | null>(null);
  sidebarOpen = signal(false);

  readonly navItems = [
    { label: 'Dashboard', route: '/dashboard/home', icon: '✨' },
    { label: 'Period Tracker', route: '/dashboard/periods', icon: '🩸' },
    { label: 'Ovulation & Cycle', route: '/dashboard/ovulation', icon: '🌸' },
    { label: 'Reports', route: '/dashboard/reports', icon: '📊' },
    { label: 'Settings', route: '/dashboard/settings', icon: '⚙️' },
  ];

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe((user) => {
      this.currentUser.set(user);
    });
  }

  toggleSidebar(): void {
    this.sidebarOpen.set(!this.sidebarOpen());
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  goToLogPeriod(): void {
    this.closeSidebar();
    this.router.navigate(['/dashboard/periods']);
  }

  logout(): void {
    this.closeSidebar();
    this.authService.logout();
  }
}
