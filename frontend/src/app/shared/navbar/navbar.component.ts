import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <a class="brand-lockup" routerLink="/dashboard" aria-label="Northstar CRM home">
        <span class="brand-mark">
          <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
            <path d="M20 4 23.7 16.3 36 20 23.7 23.7 20 36 16.3 23.7 4 20 16.3 16.3Z" fill="#fff"/>
            <path d="M20 4 23.7 16.3 20 20Z" fill="#67e8f9"/>
            <path d="M36 20 23.7 23.7 20 20Z" fill="#38bdf8"/>
            <circle cx="20" cy="20" r="2.8" fill="#0f172a"/>
          </svg>
        </span>
        <span>
          <strong class="brand-name">northstar</strong>
          <small>SALES WORKSPACE</small>
        </span>
      </a>
      <div class="nav-caption">WORKSPACE</div>
      <nav class="side-nav" aria-label="Main navigation">
        <a routerLink="/dashboard" routerLinkActive="active" ariaCurrentWhenActive="page">
          <span class="nav-icon">▦</span> Dashboard
        </a>
        <a routerLink="/directory" routerLinkActive="active" ariaCurrentWhenActive="page">
          <span class="nav-icon">◫</span> Directory
        </a>
        <a routerLink="/leads" routerLinkActive="active" ariaCurrentWhenActive="page">
          <span class="nav-icon">↗</span> Leads
        </a>
        <a routerLink="/activities" routerLinkActive="active" ariaCurrentWhenActive="page">
          <span class="nav-icon">◷</span> Activities
        </a>
        <a routerLink="/opportunities" routerLinkActive="active" ariaCurrentWhenActive="page">
          <span class="nav-icon">▤</span> Opportunities
        </a>
      </nav>
      <div class="sidebar-footer">
        <span class="workspace-dot"></span>
        <span><strong>CRM workspace</strong><small>REST API · localhost:8080</small></span>
      </div>
    </aside>
    <header class="mobile-topbar">
      <a routerLink="/dashboard" class="mobile-brand">
        <span class="brand-mark">
          <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
            <path d="M20 4 23.7 16.3 36 20 23.7 23.7 20 36 16.3 23.7 4 20 16.3 16.3Z" fill="#fff"/>
            <path d="M20 4 23.7 16.3 20 20Z" fill="#67e8f9"/>
            <path d="M36 20 23.7 23.7 20 20Z" fill="#38bdf8"/>
            <circle cx="20" cy="20" r="2.8" fill="#0f172a"/>
          </svg>
        </span>
        northstar
      </a>
      <nav aria-label="Main navigation">
        <a routerLink="/dashboard" routerLinkActive="active">Home</a>
        <a routerLink="/directory" routerLinkActive="active">Directory</a>
        <a routerLink="/leads" routerLinkActive="active">Leads</a>
        <a routerLink="/activities" routerLinkActive="active">Tasks</a>
        <a routerLink="/opportunities" routerLinkActive="active">Pipeline</a>
      </nav>
    </header>
  `,
  styles: [`
    .sidebar {
      position: fixed; inset: 0 auto 0 0; z-index: 20; display: flex; flex-direction: column;
      width: 252px; padding: 28px 17px 18px; background: var(--sidebar-gradient); color: #d8d1ff;
      border-right: 1px solid rgb(255 255 255 / 5%);
    }
    .brand-lockup { display: flex; align-items: center; gap: 11px; margin: 0 7px 48px; color: #fff; text-decoration: none; }
    .brand-mark { display: grid; width: 38px; height: 38px; place-items: center; overflow: hidden; border: 1px solid rgb(255 255 255 / 20%); border-radius: 12px;
      background: var(--brand-gradient);
      box-shadow: 0 8px 20px rgb(8 145 178 / 28%), inset 0 1px 0 rgb(255 255 255 / 24%);
      transition: transform .2s ease, box-shadow .2s ease; }
    .brand-lockup:hover .brand-mark { transform: rotate(-4deg) scale(1.04); box-shadow: 0 11px 24px rgb(8 145 178 / 35%); }
    .brand-mark svg { width: 24px; height: 24px; filter: drop-shadow(0 2px 3px rgb(15 23 42 / 22%)); }
    .brand-name { display: block; color: white; font: 800 17px 'Plus Jakarta Sans', sans-serif; letter-spacing: -.05em; }
    .brand-lockup small { display: block; margin-top: 2px; color: #94a3b8; font-size: 9px; font-weight: 700; letter-spacing: .12em; }
    .nav-caption { padding: 0 12px 10px; color: #64748b; font-size: 10px; font-weight: 800; letter-spacing: .13em; }
    .side-nav { display: grid; gap: 5px; }
    .side-nav a { position: relative; display: flex; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 11px;
      color: #a4aec4; font-weight: 600; text-decoration: none; transition: .2s ease; }
    .side-nav a:hover { transform: translateX(2px); background: rgb(255 255 255 / 6%); color: white; }
    .side-nav a.active { background: var(--nav-active-gradient); color: white;
      box-shadow: inset 0 0 0 1px rgb(143 151 255 / 20%); }
    .side-nav a.active::before { position: absolute; inset: 10px auto 10px 0; width: 3px; border-radius: 5px;
      background: #38bdf8; content: ''; }
    .nav-icon { display: inline-grid; width: 20px; place-items: center; font-size: 18px; }
    .sidebar-footer { display: flex; align-items: center; gap: 10px; margin-top: auto; padding: 14px 8px 3px;
      border-top: 1px solid rgb(148 163 184 / 16%); font-size: 11px; }
    .sidebar-footer strong, .sidebar-footer small { display: block; }
    .sidebar-footer strong { color: #e2e8f0; font-size: 11px; }
    .sidebar-footer small { margin-top: 3px; color: #64748b; font-size: 10px; }
    .workspace-dot { width: 8px; height: 8px; flex: 0 0 auto; border-radius: 50%; background: #46d5a5; box-shadow: 0 0 0 4px rgb(70 213 165 / 12%); }
    .mobile-topbar { display: none; }
    @media (max-width: 860px) {
      .sidebar { display: none; }
      .mobile-topbar { position: fixed; inset: 0 0 auto; z-index: 30; display: flex; align-items: center; justify-content: space-between;
        gap: 12px; padding: 12px 16px; background: rgb(16 23 43 / 96%); box-shadow: 0 8px 24px rgb(15 23 42 / 16%);
        backdrop-filter: blur(16px); }
      .mobile-brand { display: flex; align-items: center; gap: 8px; color: white; font: 800 14px 'Plus Jakarta Sans', sans-serif; text-decoration: none; }
      .mobile-brand .brand-mark { width: 31px; height: 31px; border-radius: 9px; }
      .mobile-brand .brand-mark svg { width: 19px; height: 19px; }
      .mobile-topbar nav { display: flex; gap: 4px; overflow-x: auto; }
      .mobile-topbar nav a { padding: 7px 10px; border-radius: 8px; color: #cbd5e1; font-size: 11px; font-weight: 600; text-decoration: none; white-space: nowrap; }
      .mobile-topbar nav a.active { background: rgb(99 112 245 / 25%); color: white; }
    }
    @media (max-width: 500px) {
      .mobile-topbar { align-items: flex-start; flex-direction: column; gap: 8px; padding: 9px 13px 10px; }
      .mobile-topbar nav { width: 100%; }
      .mobile-topbar nav a { padding: 6px 9px; }
    }
  `]
})
export class NavbarComponent {}
