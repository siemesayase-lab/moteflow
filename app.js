// MoteFlow Application Logic
(function() {
  'use strict';

  // --- STATE MANAGEMENT ---
  const state = {
    currentRoute: 'overview',
    leads: JSON.parse(localStorage.getItem('moteflow_leads')) || INITIAL_LEADS,
    meetings: JSON.parse(localStorage.getItem('moteflow_meetings')) || INITIAL_MEETINGS,
    tasks: JSON.parse(localStorage.getItem('moteflow_tasks')) || INITIAL_TASKS,
    activities: JSON.parse(localStorage.getItem('moteflow_activities')) || INITIAL_ACTIVITIES,
    profile: JSON.parse(localStorage.getItem('moteflow_profile')) || INITIAL_PROFILE,
    notifications: JSON.parse(localStorage.getItem('moteflow_notifications')) || INITIAL_NOTIFICATIONS,
    leadsFilter: 'all',
    leadsSearch: '',
    leadsSort: 'desc',
    selectedLeadId: null,
    selectedMeetingId: null,
    statsPeriod: '30d'
  };

  // Helper to persist state
  function saveState() {
    localStorage.setItem('moteflow_leads', JSON.stringify(state.leads));
    localStorage.setItem('moteflow_meetings', JSON.stringify(state.meetings));
    localStorage.setItem('moteflow_tasks', JSON.stringify(state.tasks));
    localStorage.setItem('moteflow_activities', JSON.stringify(state.activities));
    localStorage.setItem('moteflow_profile', JSON.stringify(state.profile));
    localStorage.setItem('moteflow_notifications', JSON.stringify(state.notifications));
  }

  // Currency & formatting helpers
  function formatSEK(num) {
    return new Intl.NumberFormat('sv-SE', {
      style: 'currency',
      currency: 'SEK',
      maximumFractionDigits: 0
    }).format(num);
  }

  function formatTkr(num) {
    return Math.round(num / 1000) + ' tkr';
  }

  function getInitials(name) {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  }

  // --- TOAST SYSTEM ---
  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const bgClass = type === 'success' ? 'bg-card text-foreground border-success/40' : 'bg-card text-foreground border-destructive/40';
    const iconName = type === 'success' ? 'check-circle-2' : 'alert-circle';
    const iconColor = type === 'success' ? 'text-success' : 'text-destructive';

    toast.className = `flex items-center gap-3 rounded-xl border p-3.5 shadow-lift transition-all transform duration-300 pointer-events-auto ${bgClass}`;
    toast.innerHTML = `
      <i data-lucide="${iconName}" class="h-5 w-5 ${iconColor} shrink-0"></i>
      <span class="text-xs font-medium">${message}</span>
    `;

    container.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-2');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // --- ROUTER ---
  function initRouter() {
    const handleRoute = () => {
      const hash = window.location.hash.replace('#', '') || 'overview';
      navigate(hash);
    };

    window.addEventListener('hashchange', handleRoute);
    handleRoute();

    // Setup sidebar nav click listeners
    document.querySelectorAll('.nav-item').forEach(link => {
      link.addEventListener('click', (e) => {
        const route = link.getAttribute('data-nav');
        navigate(route);
      });
    });

    // Mobile nav item listeners
    document.querySelectorAll('.mobile-nav-item').forEach(link => {
      link.addEventListener('click', () => {
        closeMobileMenu();
      });
    });
  }

  function navigate(route) {
    state.currentRoute = route;

    // Toggle panels
    document.querySelectorAll('.view-panel').forEach(panel => {
      panel.classList.add('hidden');
    });

    const targetPanel = document.getElementById(`view-${route}`);
    if (targetPanel) {
      targetPanel.classList.remove('hidden');
    } else {
      document.getElementById('view-overview').classList.remove('hidden');
    }

    // Update active class in sidebar
    document.querySelectorAll('.nav-item').forEach(link => {
      if (link.getAttribute('data-nav') === route) {
        link.classList.add('tab-active');
        link.querySelector('i')?.classList.replace('text-muted-foreground', 'text-primary');
      } else {
        link.classList.remove('tab-active');
        link.querySelector('i')?.classList.replace('text-primary', 'text-muted-foreground');
      }
    });

    // Update page title
    const titles = {
      overview: 'Översikt - MoteFlow',
      leads: 'Leads - MoteFlow',
      pipeline: 'Säljpipeline - MoteFlow',
      aktiviteter: 'Aktiviteter - MoteFlow',
      kalender: 'Kalender - MoteFlow',
      statistik: 'Statistik - MoteFlow',
      installningar: 'Inställningar - MoteFlow'
    };
    document.title = titles[route] || 'MoteFlow';

    // Refresh view specific components
    renderRoute(route);
    if (window.lucide) lucide.createIcons();
  }

  function renderRoute(route) {
    switch (route) {
      case 'overview':
        renderOverview();
        break;
      case 'leads':
        renderLeads();
        break;
      case 'pipeline':
        renderPipeline();
        break;
      case 'aktiviteter':
        renderActivities();
        break;
      case 'kalender':
        renderCalendar();
        break;
      case 'statistik':
        renderStatistics();
        break;
      case 'installningar':
        renderSettings();
        break;
    }
  }

  // --- 1. ÖVERSIKT RENDERING ---
  let overviewRevenueChart = null;
  let overviewWeeklyChart = null;

  function renderOverview() {
    // Subtitle & KPIs
    const todayMeetings = state.meetings.filter(m => m.day === 3 || m.date === '2026-10-22');
    const pendingTasks = state.tasks.filter(t => !t.done);
    const subtitle = document.getElementById('overview-subtitle');
    if (subtitle) {
      subtitle.textContent = `Torsdag 22 oktober · Du har ${todayMeetings.length} möten och ${state.tasks.length} uppgifter idag.`;
    }

    // Calculate total pipeline value
    const totalPipeline = state.leads.reduce((sum, l) => sum + l.value, 0);
    const wonValue = state.leads.filter(l => l.stage === 'Vunnen').reduce((sum, l) => sum + l.value, 0);

    const kpiBooked = document.getElementById('kpi-booked');
    if (kpiBooked) kpiBooked.textContent = state.meetings.length + 24;

    const kpiLeads = document.getElementById('kpi-leads');
    if (kpiLeads) kpiLeads.textContent = state.leads.length + 110;

    // Render Upcoming meetings list
    const meetingsList = document.getElementById('overview-meetings-list');
    if (meetingsList) {
      const days = ['Mån', 'Tis', 'Ons', 'Tors', 'Fre'];
      const icons = {
        Video: 'video',
        Fysiskt: 'map-pin',
        Telefon: 'phone'
      };

      meetingsList.innerHTML = state.meetings.slice(0, 5).map(m => `
        <li class="flex items-center gap-3 rounded-lg p-2 -m-2 transition hover:bg-muted cursor-pointer" onclick="window.MoteFlow.openMeetingDetails('${m.id}')">
          <div class="w-12 shrink-0 text-center">
            <p class="text-sm font-semibold">${m.start}</p>
            <p class="text-[11px] text-muted-foreground">${days[m.day % 5] || 'Idag'}</p>
          </div>
          <div class="h-9 w-px bg-border"></div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium">${m.title}</p>
            <p class="truncate text-xs text-muted-foreground">${m.lead} · ${m.company}</p>
          </div>
          <i data-lucide="${icons[m.type] || 'video'}" class="h-4 w-4 text-muted-foreground"></i>
        </li>
      `).join('');
    }

    // Render Today's Tasks
    renderOverviewTasks();

    // Render Pipeline Progress bars
    renderOverviewPipelineBars();

    // Render Charts
    renderOverviewCharts();
  }

  function renderOverviewTasks() {
    const tasksList = document.getElementById('overview-tasks-list');
    const tasksCount = document.getElementById('overview-tasks-count');
    const tasksBar = document.getElementById('overview-tasks-bar');
    if (!tasksList) return;

    const completed = state.tasks.filter(t => t.done).length;
    const total = state.tasks.length;
    const pct = total > 0 ? (completed / total) * 100 : 0;

    if (tasksCount) tasksCount.textContent = `${completed}/${total} klara`;
    if (tasksBar) tasksBar.style.width = `${pct}%`;

    tasksList.innerHTML = state.tasks.map(t => `
      <li>
        <button class="flex w-full items-start gap-3 rounded-lg p-2 text-left transition hover:bg-muted" onclick="window.MoteFlow.toggleTask('${t.id}')">
          <span class="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border ${t.done ? 'border-primary bg-primary text-primary-foreground' : 'border-input'}">
            ${t.done ? '<i data-lucide="check" class="h-3 w-3"></i>' : ''}
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-medium ${t.done ? 'text-muted-foreground line-through' : ''}">${t.title}</span>
            <span class="block truncate text-xs text-muted-foreground">${t.related}</span>
          </span>
          <span class="text-xs text-muted-foreground">${t.time}</span>
        </button>
      </li>
    `).join('');
  }

  function renderOverviewPipelineBars() {
    const container = document.getElementById('overview-pipeline-progress');
    if (!container) return;

    const stageSums = {};
    INITIAL_STAGES.forEach(s => stageSums[s] = 0);
    state.leads.forEach(l => {
      if (stageSums[l.stage] !== undefined) stageSums[l.stage] += l.value;
    });

    const maxVal = Math.max(...Object.values(stageSums), 1);

    container.innerHTML = INITIAL_STAGES.filter(s => s !== 'Förlorad').map(stage => {
      const val = stageSums[stage] || 0;
      const widthPct = Math.round((val / maxVal) * 100);
      return `
        <li>
          <div class="mb-1.5 flex justify-between text-sm">
            <span class="font-medium">${stage}</span>
            <span class="text-muted-foreground">${formatSEK(val)}</span>
          </div>
          <div class="h-2 overflow-hidden rounded-full bg-muted">
            <div class="bg-brand h-full rounded-full transition-all duration-500" style="width: ${widthPct}%"></div>
          </div>
        </li>
      `;
    }).join('');
  }

  function renderOverviewCharts() {
    // 1. Revenue Chart
    const ctxRev = document.getElementById('overview-revenue-chart');
    if (ctxRev) {
      if (overviewRevenueChart) overviewRevenueChart.destroy();
      overviewRevenueChart = new Chart(ctxRev, {
        type: 'bar',
        data: {
          labels: REVENUE_DATA.map(d => d.month),
          datasets: [
            {
              label: 'Utfall (tkr)',
              data: REVENUE_DATA.map(d => d.intakt),
              backgroundColor: 'oklch(55% 0.2 258)',
              borderRadius: 6
            },
            {
              label: 'Mål (tkr)',
              data: REVENUE_DATA.map(d => d.mal),
              backgroundColor: 'oklch(91% 0.01 255)',
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              align: 'end',
              labels: { font: { family: 'Geist' }, boxWidth: 12 }
            }
          },
          scales: {
            y: { grid: { color: 'rgba(0,0,0,0.05)' } },
            x: { grid: { display: false } }
          }
        }
      });
    }

    // 2. Weekly Chart
    const ctxWeekly = document.getElementById('overview-weekly-chart');
    if (ctxWeekly) {
      if (overviewWeeklyChart) overviewWeeklyChart.destroy();
      overviewWeeklyChart = new Chart(ctxWeekly, {
        type: 'bar',
        data: {
          labels: WEEKLY_MEETINGS.map(d => d.week),
          datasets: [{
            label: 'Möten',
            data: WEEKLY_MEETINGS.map(d => d.bokade),
            backgroundColor: 'oklch(55% 0.2 258)',
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { grid: { color: 'rgba(0,0,0,0.05)' } },
            x: { grid: { display: false } }
          }
        }
      });
    }
  }

  // --- 2. LEADS RENDERING ---
  function renderLeads() {
    const tbody = document.getElementById('leads-table-body');
    const headerSubtitle = document.getElementById('leads-header-subtitle');
    const sidebarCount = document.getElementById('sidebar-leads-count');
    const paginationInfo = document.getElementById('leads-pagination-info');
    if (!tbody) return;

    if (sidebarCount) sidebarCount.textContent = state.leads.length;

    // Filter leads
    let filtered = state.leads.filter(l => {
      const matchesStage = state.leadsFilter === 'all' || l.stage === state.leadsFilter;
      const term = state.leadsSearch.toLowerCase();
      const matchesSearch = !term ||
        l.name.toLowerCase().includes(term) ||
        l.company.toLowerCase().includes(term) ||
        l.email.toLowerCase().includes(term) ||
        l.role.toLowerCase().includes(term) ||
        l.city.toLowerCase().includes(term);
      return matchesStage && matchesSearch;
    });

    // Sort leads
    filtered.sort((a, b) => {
      if (state.leadsSort === 'desc') return b.value - a.value;
      return a.value - b.value;
    });

    const totalPotential = state.leads.reduce((sum, l) => sum + l.value, 0);
    if (headerSubtitle) {
      headerSubtitle.textContent = `${state.leads.length} leads · ${formatSEK(totalPotential)} i potentiellt värde`;
    }
    if (paginationInfo) {
      paginationInfo.textContent = `Visar ${filtered.length} av ${state.leads.length} leads`;
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">
            Inga leads matchar din sökning eller filter.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(l => {
      const badgeClass = STAGE_BADGES[l.stage] || 'bg-muted text-muted-foreground';
      return `
        <tr class="group transition hover:bg-surface cursor-pointer" onclick="window.MoteFlow.openLeadDetails('${l.id}')">
          <td class="px-4 py-3" onclick="event.stopPropagation()">
            <input type="checkbox" class="accent-primary rounded lead-select-box" data-id="${l.id}"/>
          </td>
          <td class="px-4 py-3">
            <div class="flex items-center gap-3">
              <div class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
                ${getInitials(l.name)}
              </div>
              <div class="min-w-0">
                <p class="font-medium">${l.name}</p>
                <p class="truncate text-xs text-muted-foreground">${l.email}</p>
              </div>
            </div>
          </td>
          <td class="px-4 py-3">
            <p class="whitespace-nowrap font-medium">${l.company}</p>
            <p class="text-xs text-muted-foreground">${l.role} · ${l.city}</p>
          </td>
          <td class="px-4 py-3">
            <span class="whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ${badgeClass}">
              ${l.stage}
            </span>
          </td>
          <td class="whitespace-nowrap px-4 py-3 font-medium tabular-nums">
            ${formatSEK(l.value)}
          </td>
          <td class="whitespace-nowrap px-4 py-3 text-muted-foreground">
            ${l.source}
          </td>
          <td class="whitespace-nowrap px-4 py-3 font-medium text-xs">
            ${l.owner}
          </td>
          <td class="whitespace-nowrap px-4 py-3 text-muted-foreground">
            ${l.lastContact}
          </td>
          <td class="px-4 py-3 text-right" onclick="event.stopPropagation()">
            <button class="rounded p-1 hover:bg-muted text-muted-foreground" onclick="window.MoteFlow.openLeadDetails('${l.id}')">
              <i data-lucide="chevron-right" class="h-4 w-4"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  // --- 3. SÄLJPIPELINE (KANBAN) RENDERING ---
  function renderPipeline() {
    const board = document.getElementById('pipeline-board');
    if (!board) return;

    board.innerHTML = INITIAL_STAGES.map(stage => {
      const dealsInStage = state.leads.filter(l => l.stage === stage);
      const stageSum = dealsInStage.reduce((sum, d) => sum + d.value, 0);

      const dotColors = {
        'Ny lead': 'bg-slate-400',
        'Kontaktad': 'bg-primary',
        'Uppföljning': 'bg-warning',
        'Möte bokat': 'bg-violet',
        'Vunnen': 'bg-success',
        'Förlorad': 'bg-destructive'
      };

      return `
        <div class="flex w-72 flex-col rounded-2xl border bg-surface p-3 transition kanban-column" data-stage="${stage}" ondragover="window.MoteFlow.handleDragOver(event)" ondragleave="window.MoteFlow.handleDragLeave(event)" ondrop="window.MoteFlow.handleDrop(event, '${stage}')">
          <!-- Column Header -->
          <div class="mb-3 flex items-center justify-between px-1">
            <div class="flex items-center gap-2">
              <span class="h-2 w-2 rounded-full ${dotColors[stage] || 'bg-muted-foreground'}"></span>
              <span class="text-sm font-semibold">${stage}</span>
              <span class="rounded-full bg-card px-2 text-xs text-muted-foreground border">${dealsInStage.length}</span>
            </div>
            <span class="text-xs font-medium text-muted-foreground">${formatSEK(stageSum)}</span>
          </div>

          <!-- Cards container -->
          <div class="flex min-h-32 flex-col gap-2.5">
            ${dealsInStage.map(deal => `
              <div draggable="true" ondragstart="window.MoteFlow.handleDragStart(event, '${deal.id}')" onclick="window.MoteFlow.openLeadDetails('${deal.id}')" class="card-surface cursor-grab p-3.5 transition hover:shadow-lift active:cursor-grabbing">
                <div class="flex items-start justify-between gap-2">
                  <p class="text-sm font-semibold leading-snug">${deal.company}</p>
                  <i data-lucide="grip-vertical" class="h-4 w-4 shrink-0 text-muted-foreground cursor-grab"></i>
                </div>
                <p class="mt-0.5 text-xs text-muted-foreground">${deal.name} · ${deal.role}</p>
                <div class="mt-3 flex items-center justify-between">
                  <span class="text-sm font-bold tracking-tight">${formatSEK(deal.value)}</span>
                  <div class="flex items-center gap-1.5">
                    <span class="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">${deal.source}</span>
                    <span class="grid h-6 w-6 place-items-center rounded-full bg-primary-soft text-[10px] font-semibold text-primary">${getInitials(deal.owner)}</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Column Add button -->
          <button class="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-dashed py-2 text-xs font-medium text-muted-foreground transition hover:bg-card hover:text-foreground" onclick="window.MoteFlow.openQuickAddDeal('${stage}')">
            <i data-lucide="plus" class="h-3.5 w-3.5"></i> Lägg till
          </button>
        </div>
      `;
    }).join('');
  }

  // --- 4. AKTIVITETER RENDERING ---
  function renderActivities() {
    const list = document.getElementById('activities-timeline');
    const filter = document.getElementById('activity-filter-select')?.value || 'Alla';
    if (!list) return;

    let filtered = state.activities;
    if (filter !== 'Alla') {
      filtered = state.activities.filter(a => a.kind === filter);
    }

    const icons = {
      'Möte': 'calendar-check',
      'Affär': 'trophy',
      'E-post': 'mail',
      'Samtal': 'phone-call',
      'Lead': 'user-plus',
      'Anteckning': 'file-text'
    };

    list.innerHTML = filtered.map(a => `
      <li class="relative flex gap-4">
        <div class="z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border bg-card text-primary shadow-sm">
          <i data-lucide="${icons[a.kind] || 'activity'}" class="h-4 w-4"></i>
        </div>
        <div class="pt-1">
          <p class="text-sm">
            <span class="font-semibold">${a.who}</span>
            <span class="text-muted-foreground">${a.action}</span>
            <span class="font-medium">${a.target}</span>
          </p>
          <p class="mt-0.5 text-xs text-muted-foreground">${a.when}</p>
        </div>
      </li>
    `).join('');
  }

  // --- 5. KALENDER RENDERING ---
  function renderCalendar() {
    const grid = document.getElementById('calendar-slots-grid');
    if (!grid) return;

    const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
    const days = [0, 1, 2, 3, 4]; // Mån - Fre

    let html = '';
    hours.forEach(hour => {
      html += `
        <div class="grid grid-cols-[60px_repeat(5,1fr)] border-b min-h-16">
          <div class="p-2 text-right text-xs text-muted-foreground font-mono select-none">${hour}</div>
      `;

      days.forEach(day => {
        // Find meetings in this day & hour
        const hourNum = parseInt(hour.split(':')[0]);
        const dayMeetings = state.meetings.filter(m => {
          const mHour = parseInt(m.start.split(':')[0]);
          return m.day === day && mHour === hourNum;
        });

        html += `
          <div class="border-l p-1.5 transition hover:bg-muted/40 relative cursor-pointer group" onclick="window.MoteFlow.handleSlotClick(${day}, '${hour}')">
            ${dayMeetings.map(m => {
              const colorClasses = {
                primary: 'bg-primary-soft text-primary border-primary/20',
                violet: 'bg-violet-soft text-violet border-violet/20',
                success: 'bg-success-soft text-success border-success/20',
                warning: 'bg-warning-soft text-warning border-warning/20'
              };
              const icons = { Video: 'video', Fysiskt: 'map-pin', Telefon: 'phone' };

              return `
                <div class="rounded-lg border p-2 text-xs shadow-sm transition hover:shadow-md cursor-pointer ${colorClasses[m.color] || colorClasses.primary}" onclick="event.stopPropagation(); window.MoteFlow.openMeetingDetails('${m.id}')">
                  <div class="flex items-center justify-between gap-1">
                    <p class="font-semibold truncate">${m.title}</p>
                    <i data-lucide="${icons[m.type] || 'video'}" class="h-3.5 w-3.5 shrink-0"></i>
                  </div>
                  <p class="text-[11px] opacity-80 mt-0.5 truncate">${m.start} - ${m.end} · ${m.company}</p>
                </div>
              `;
            }).join('')}
            <span class="absolute right-2 bottom-1 text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100">+ Boka</span>
          </div>
        `;
      });

      html += `</div>`;
    });

    grid.innerHTML = html;
  }

  // --- 6. STATISTIK RENDERING ---
  let statsMeetingsChart = null;
  let statsSourcesChart = null;

  function renderStatistics() {
    const ctxMeet = document.getElementById('stats-meetings-chart');
    if (ctxMeet) {
      if (statsMeetingsChart) statsMeetingsChart.destroy();
      statsMeetingsChart = new Chart(ctxMeet, {
        type: 'bar',
        data: {
          labels: WEEKLY_MEETINGS.map(d => d.week),
          datasets: [
            {
              label: 'Bokade',
              data: WEEKLY_MEETINGS.map(d => d.bokade),
              backgroundColor: 'oklch(55% 0.2 258)',
              borderRadius: 6
            },
            {
              label: 'Genomförda',
              data: WEEKLY_MEETINGS.map(d => d.genomforda),
              backgroundColor: 'oklch(60% 0.14 158)',
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', align: 'end' }
          },
          scales: {
            y: { grid: { color: 'rgba(0,0,0,0.05)' } },
            x: { grid: { display: false } }
          }
        }
      });
    }

    const ctxSources = document.getElementById('stats-sources-chart');
    if (ctxSources) {
      if (statsSourcesChart) statsSourcesChart.destroy();
      statsSourcesChart = new Chart(ctxSources, {
        type: 'doughnut',
        data: {
          labels: LEAD_SOURCES.map(s => s.name),
          datasets: [{
            data: LEAD_SOURCES.map(s => s.value),
            backgroundColor: [
              '#2563eb',
              '#6366f1',
              '#10b981',
              '#f59e0b',
              '#94a3b8'
            ],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: { legend: { display: false } }
        }
      });
    }
  }

  // --- 7. INSTÄLLNINGAR RENDERING ---
  function renderSettings() {
    const nameInput = document.getElementById('input-profile-name');
    const emailInput = document.getElementById('input-profile-email');
    const companyInput = document.getElementById('input-profile-company');
    const tzInput = document.getElementById('input-profile-timezone');

    if (nameInput) nameInput.value = state.profile.name;
    if (emailInput) emailInput.value = state.profile.email;
    if (companyInput) companyInput.value = state.profile.company;
    if (tzInput) tzInput.value = state.profile.timezone;
  }

  // --- MODAL CONTROLLERS ---

  // 1. Boka Möte Modal
  function openBookingModal(preselectedLeadId = null, preselectedDate = null, preselectedTime = null) {
    const modal = document.getElementById('modal-book-meeting');
    const leadSelect = document.getElementById('book-meeting-lead');
    if (!modal || !leadSelect) return;

    // Populate leads dropdown
    leadSelect.innerHTML = state.leads.map(l => `
      <option value="${l.id}" ${l.id === preselectedLeadId ? 'selected' : ''}>
        ${l.name} (${l.company})
      </option>
    `).join('');

    if (preselectedDate) {
      document.getElementById('book-meeting-date').value = preselectedDate;
    }
    if (preselectedTime) {
      document.getElementById('book-meeting-time').value = preselectedTime;
    }

    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
  }

  function closeBookingModal() {
    document.getElementById('modal-book-meeting')?.classList.add('hidden');
  }

  // 2. Skapa Ny Lead Modal
  function openCreateLeadModal() {
    document.getElementById('modal-create-lead')?.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
  }

  function closeCreateLeadModal() {
    document.getElementById('modal-create-lead')?.classList.add('hidden');
  }

  // 3. Lead Details Slide-over Drawer
  function openLeadDetails(leadId) {
    const lead = state.leads.find(l => l.id === leadId);
    if (!lead) return;

    state.selectedLeadId = leadId;
    const drawer = document.getElementById('drawer-lead-details');
    const body = document.getElementById('lead-drawer-body');
    if (!drawer || !body) return;

    body.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="grid h-12 w-12 place-items-center rounded-full bg-primary-soft text-base font-bold text-primary">
          ${getInitials(lead.name)}
        </div>
        <div>
          <h4 class="text-lg font-bold">${lead.name}</h4>
          <p class="text-xs text-muted-foreground">${lead.role} · ${lead.company}</p>
        </div>
      </div>

      <!-- Quick Action Buttons -->
      <div class="grid grid-cols-2 gap-2 pt-2">
        <a href="mailto:${lead.email}" class="flex items-center justify-center gap-1.5 rounded-lg border bg-surface py-2 text-xs font-medium hover:bg-muted">
          <i data-lucide="mail" class="h-3.5 w-3.5 text-primary"></i> Skicka e-post
        </a>
        <a href="tel:${lead.phone}" class="flex items-center justify-center gap-1.5 rounded-lg border bg-surface py-2 text-xs font-medium hover:bg-muted">
          <i data-lucide="phone" class="h-3.5 w-3.5 text-primary"></i> Ring (${lead.phone})
        </a>
      </div>

      <!-- Stage Selector -->
      <div class="rounded-xl border p-4 bg-surface space-y-2">
        <label class="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">Aktuell fas i pipeline</label>
        <select id="drawer-stage-select" class="h-9 w-full rounded-lg border bg-card px-3 text-sm outline-none" onchange="window.MoteFlow.updateLeadStage('${lead.id}', this.value)">
          ${INITIAL_STAGES.map(s => `
            <option value="${s}" ${s === lead.stage ? 'selected' : ''}>${s}</option>
          `).join('')}
        </select>
      </div>

      <!-- Lead Details List -->
      <div class="space-y-3 text-sm">
        <div class="flex justify-between py-1.5 border-b">
          <span class="text-muted-foreground">Potentiellt affärsvärde</span>
          <span class="font-bold">${formatSEK(lead.value)}</span>
        </div>
        <div class="flex justify-between py-1.5 border-b">
          <span class="text-muted-foreground">Ort</span>
          <span class="font-medium">${lead.city}</span>
        </div>
        <div class="flex justify-between py-1.5 border-b">
          <span class="text-muted-foreground">Leadskälla</span>
          <span class="font-medium">${lead.source}</span>
        </div>
        <div class="flex justify-between py-1.5 border-b">
          <span class="text-muted-foreground">Ansvarig säljare</span>
          <span class="font-medium">${lead.owner}</span>
        </div>
        <div class="flex justify-between py-1.5 border-b">
          <span class="text-muted-foreground">Senaste kontakt</span>
          <span class="font-medium">${lead.lastContact}</span>
        </div>
      </div>

      <!-- Lead Activities / Meetings -->
      <div>
        <h5 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Möten och historik</h5>
        <div class="rounded-lg border bg-surface p-3 space-y-2 text-xs">
          <p class="font-medium text-foreground">Kopplade möten i MoteFlow:</p>
          ${state.meetings.filter(m => m.lead === lead.name).length > 0 ? 
            state.meetings.filter(m => m.lead === lead.name).map(m => `
              <div class="p-2 rounded bg-card border flex items-center justify-between">
                <span>${m.title} (${m.start})</span>
                <span class="text-muted-foreground">${m.type}</span>
              </div>
            `).join('')
            : '<p class="text-muted-foreground italic">Inga möten bokade ännu.</p>'
          }
        </div>
      </div>
    `;

    drawer.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
  }

  function closeLeadDetails() {
    document.getElementById('drawer-lead-details')?.classList.add('hidden');
  }

  // 4. Meeting Details Modal
  function openMeetingDetails(meetingId) {
    const meeting = state.meetings.find(m => m.id === meetingId);
    if (!meeting) return;

    state.selectedMeetingId = meetingId;
    const modal = document.getElementById('modal-meeting-details');
    const content = document.getElementById('meeting-detail-content');
    const titleEl = document.getElementById('meeting-detail-title');
    if (!modal || !content) return;

    if (titleEl) titleEl.textContent = meeting.title;

    content.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
          <i data-lucide="${meeting.type === 'Video' ? 'video' : (meeting.type === 'Telefon' ? 'phone' : 'map-pin')}" class="h-5 w-5"></i>
        </div>
        <div>
          <p class="text-sm font-semibold">${meeting.lead}</p>
          <p class="text-xs text-muted-foreground">${meeting.company}</p>
        </div>
      </div>

      <div class="rounded-xl border bg-surface p-3 space-y-2 text-sm">
        <div class="flex items-center gap-2">
          <i data-lucide="clock" class="h-4 w-4 text-muted-foreground"></i>
          <span>${meeting.start} - ${meeting.end}</span>
        </div>
        <div class="flex items-center gap-2">
          <i data-lucide="calendar" class="h-4 w-4 text-muted-foreground"></i>
          <span>${meeting.date || '2026-10-22'}</span>
        </div>
        ${meeting.link ? `
          <div class="flex items-center gap-2 text-primary font-mono text-xs">
            <i data-lucide="link" class="h-4 w-4"></i>
            <a href="${meeting.link}" target="_blank" class="hover:underline truncate">${meeting.link}</a>
          </div>
        ` : ''}
      </div>

      <div>
        <p class="text-xs font-semibold text-muted-foreground mb-1">Mötesanteckningar:</p>
        <p class="text-xs bg-surface p-2.5 rounded-lg border text-foreground">${meeting.notes || 'Inga anteckningar tillagda.'}</p>
      </div>
    `;

    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
  }

  function closeMeetingDetails() {
    document.getElementById('modal-meeting-details')?.classList.add('hidden');
  }

  // 5. Command Palette Search (⌘K)
  function openSearchPalette() {
    const modal = document.getElementById('modal-search-palette');
    const input = document.getElementById('palette-search-input');
    if (!modal) return;
    modal.classList.remove('hidden');
    input.value = '';
    renderPaletteResults('');
    input.focus();
    if (window.lucide) lucide.createIcons();
  }

  function closeSearchPalette() {
    document.getElementById('modal-search-palette')?.classList.add('hidden');
  }

  function renderPaletteResults(query) {
    const container = document.getElementById('palette-results');
    if (!container) return;

    const term = query.toLowerCase().trim();
    if (!term) {
      container.innerHTML = `
        <div class="p-3 text-xs text-muted-foreground">
          Börja skriv för att söka bland alla leads, företag, möten och aktiviteter...
        </div>
      `;
      return;
    }

    const matchedLeads = state.leads.filter(l => l.name.toLowerCase().includes(term) || l.company.toLowerCase().includes(term)).slice(0, 4);
    const matchedMeetings = state.meetings.filter(m => m.title.toLowerCase().includes(term) || m.lead.toLowerCase().includes(term)).slice(0, 3);

    let html = '';
    if (matchedLeads.length > 0) {
      html += '<p class="px-3 pt-2 pb-1 text-[11px] font-semibold uppercase text-muted-foreground">Leads & Företag</p>';
      matchedLeads.forEach(l => {
        html += `
          <div class="flex items-center justify-between p-2.5 hover:bg-muted rounded-lg cursor-pointer transition" onclick="window.MoteFlow.selectPaletteLead('${l.id}')">
            <div class="flex items-center gap-2.5">
              <i data-lucide="user" class="h-4 w-4 text-primary"></i>
              <div>
                <p class="font-medium text-xs">${l.name}</p>
                <p class="text-[11px] text-muted-foreground">${l.company} · ${formatSEK(l.value)}</p>
              </div>
            </div>
            <span class="text-[10px] rounded bg-muted px-1.5 py-0.5">${l.stage}</span>
          </div>
        `;
      });
    }

    if (matchedMeetings.length > 0) {
      html += '<p class="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase text-muted-foreground">Möten i kalendern</p>';
      matchedMeetings.forEach(m => {
        html += `
          <div class="flex items-center justify-between p-2.5 hover:bg-muted rounded-lg cursor-pointer transition" onclick="window.MoteFlow.selectPaletteMeeting('${m.id}')">
            <div class="flex items-center gap-2.5">
              <i data-lucide="calendar" class="h-4 w-4 text-violet"></i>
              <div>
                <p class="font-medium text-xs">${m.title}</p>
                <p class="text-[11px] text-muted-foreground">${m.lead} (${m.start})</p>
              </div>
            </div>
            <span class="text-[10px] text-muted-foreground">${m.type}</span>
          </div>
        `;
      });
    }

    if (!html) {
      html = '<div class="p-4 text-center text-xs text-muted-foreground">Inga resultat hittades för "' + query + '"</div>';
    }

    container.innerHTML = html;
    if (window.lucide) lucide.createIcons();
  }

  // --- ACTIONS & EVENT HANDLERS ---

  // Book meeting form submit
  function handleBookMeetingSubmit(e) {
    e.preventDefault();
    const leadId = document.getElementById('book-meeting-lead').value;
    const title = document.getElementById('book-meeting-title').value;
    const type = document.getElementById('book-meeting-type').value;
    const color = document.getElementById('book-meeting-color').value;
    const date = document.getElementById('book-meeting-date').value;
    const timeSlot = document.getElementById('book-meeting-time').value;
    const notes = document.getElementById('book-meeting-notes').value;

    const lead = state.leads.find(l => l.id === leadId);
    const [start, end] = timeSlot.split(' - ');

    // Calculate day of week index (0=Mon, 4=Fri)
    const dateObj = new Date(date);
    const dayOfWeek = (dateObj.getDay() + 6) % 7; // Monday = 0

    const newMeeting = {
      id: 'm-' + Date.now(),
      title,
      lead: lead ? lead.name : 'Kontakt',
      company: lead ? lead.company : 'Företag',
      day: Math.min(dayOfWeek, 4),
      date,
      start: start.trim(),
      end: end.trim(),
      type,
      color,
      link: type === 'Video' ? `https://meet.google.com/mot-${Date.now().toString().slice(-6)}` : null,
      notes
    };

    state.meetings.push(newMeeting);

    // If lead was in earlier stage, advance to "Möte bokat"
    if (lead && (lead.stage === 'Ny lead' || lead.stage === 'Kontaktad')) {
      lead.stage = 'Möte bokat';
    }

    // Add activity
    state.activities.unshift({
      id: 'act-' + Date.now(),
      who: state.profile.name.split(' ')[0] + ' S.',
      action: 'bokade ett möte med',
      target: lead ? lead.name : title,
      when: 'Just nu',
      kind: 'Möte'
    });

    saveState();
    closeBookingModal();
    showToast(`Mötet "${title}" har bokats! Synkat till kalendern.`);
    renderRoute(state.currentRoute);

    // Trigger subtle confetti
    if (window.confetti) {
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
    }
  }

  // Create lead form submit
  function handleCreateLeadSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('lead-name').value;
    const company = document.getElementById('lead-company').value;
    const role = document.getElementById('lead-role').value || 'Kontakt';
    const city = document.getElementById('lead-city').value || 'Sverige';
    const value = parseInt(document.getElementById('lead-value').value) || 100000;
    const source = document.getElementById('lead-source').value;
    const stage = document.getElementById('lead-stage').value;
    const owner = document.getElementById('lead-owner').value;

    const email = name.toLowerCase().replace(/å|ä/g, 'a').replace(/ö/g, 'o').replace(/ /g, '.') + '@' + company.toLowerCase().split(' ')[0] + '.se';

    const newLead = {
      id: 'L-' + (1050 + state.leads.length + 1),
      name,
      company,
      role,
      city,
      value,
      stage,
      source,
      owner,
      lastContact: 'Idag',
      email,
      phone: '070-' + Math.floor(100 + Math.random() * 900) + ' ' + Math.floor(10 + Math.random() * 90) + ' ' + Math.floor(10 + Math.random() * 90)
    };

    state.leads.unshift(newLead);

    // Log activity
    state.activities.unshift({
      id: 'act-' + Date.now(),
      who: owner,
      action: 'lade till ny lead',
      target: name,
      when: 'Just nu',
      kind: 'Lead'
    });

    saveState();
    closeCreateLeadModal();
    showToast(`Lead "${name}" har skapats!`);
    renderRoute(state.currentRoute);
  }

  // Export leads to CSV
  function exportLeadsCSV() {
    let csv = '\uFEFFID;Namn;Företag;Roll;Ort;Värde (SEK);Status;Källa;Ansvarig;E-post;Telefon\n';
    state.leads.forEach(l => {
      csv += `${l.id};"${l.name}";"${l.company}";"${l.role}";"${l.city}";${l.value};"${l.stage}";"${l.source}";"${l.owner}";"${l.email}";"${l.phone}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moteflow-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('Leads exporterades till CSV-fil!');
  }

  // Toggle Task Completion
  function toggleTask(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;
    task.done = !task.done;
    saveState();
    renderOverviewTasks();
    if (task.done) {
      showToast(`Uppgift markerad som klar!`);
    }
  }

  // Update lead stage
  function updateLeadStage(leadId, newStage) {
    const lead = state.leads.find(l => l.id === leadId);
    if (!lead) return;
    const oldStage = lead.stage;
    lead.stage = newStage;

    // Log activity
    state.activities.unshift({
      id: 'act-' + Date.now(),
      who: state.profile.name.split(' ')[0] + ' S.',
      action: 'flyttade',
      target: `${lead.name} till ${newStage}`,
      when: 'Just nu',
      kind: 'Affär'
    });

    if (newStage === 'Vunnen' && window.confetti) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }

    saveState();
    showToast(`Status ändrad till "${newStage}" för ${lead.name}`);
    renderRoute(state.currentRoute);
  }

  // Delete lead
  function deleteLead(leadId) {
    if (!confirm('Är du säker på att du vill ta bort denna lead?')) return;
    state.leads = state.leads.filter(l => l.id !== leadId);
    saveState();
    closeLeadDetails();
    showToast('Lead raderad!');
    renderRoute(state.currentRoute);
  }

  // Cancel meeting
  function cancelMeeting(meetingId) {
    if (!confirm('Vill du avboka detta möte?')) return;
    state.meetings = state.meetings.filter(m => m.id !== meetingId);
    saveState();
    closeMeetingDetails();
    showToast('Mötet har avbokats.');
    renderRoute(state.currentRoute);
  }

  // Mobile menu helpers
  function openMobileMenu() {
    document.getElementById('mobile-sidebar-backdrop')?.classList.remove('hidden');
  }

  function closeMobileMenu() {
    document.getElementById('mobile-sidebar-backdrop')?.classList.add('hidden');
  }

  // --- INITIALIZE ALL EVENT LISTENERS ---
  function initEvents() {
    // Top bar Boka Möte button
    document.getElementById('btn-open-booking-modal')?.addEventListener('click', () => openBookingModal());
    document.getElementById('btn-close-booking-modal')?.addEventListener('click', closeBookingModal);
    document.getElementById('btn-cancel-booking-modal')?.addEventListener('click', closeBookingModal);
    document.getElementById('form-book-meeting')?.addEventListener('submit', handleBookMeetingSubmit);

    // Create lead modal buttons
    document.getElementById('btn-open-create-lead-modal')?.addEventListener('click', openCreateLeadModal);
    document.getElementById('btn-close-lead-modal')?.addEventListener('click', closeCreateLeadModal);
    document.getElementById('btn-cancel-lead-modal')?.addEventListener('click', closeCreateLeadModal);
    document.getElementById('form-create-lead')?.addEventListener('submit', handleCreateLeadSubmit);

    // Export leads button
    document.getElementById('btn-export-leads')?.addEventListener('click', exportLeadsCSV);

    // Lead drawer close
    document.getElementById('btn-close-lead-drawer')?.addEventListener('click', closeLeadDetails);
    document.getElementById('btn-drawer-delete-lead')?.addEventListener('click', () => {
      if (state.selectedLeadId) deleteLead(state.selectedLeadId);
    });
    document.getElementById('btn-drawer-book-meeting')?.addEventListener('click', () => {
      const leadId = state.selectedLeadId;
      closeLeadDetails();
      openBookingModal(leadId);
    });

    // Meeting modal close & actions
    document.getElementById('btn-close-meeting-detail')?.addEventListener('click', closeMeetingDetails);
    document.getElementById('btn-cancel-meeting')?.addEventListener('click', () => {
      if (state.selectedMeetingId) cancelMeeting(state.selectedMeetingId);
    });
    document.getElementById('btn-join-meeting')?.addEventListener('click', () => {
      const meeting = state.meetings.find(m => m.id === state.selectedMeetingId);
      if (meeting && meeting.link) {
        window.open(meeting.link, '_blank');
      } else {
        showToast('Fysiskt möte på plats: ' + (meeting ? meeting.location || 'Kontoret' : ''));
      }
    });

    // Mobile menu toggle
    document.getElementById('btn-open-mobile-menu')?.addEventListener('click', openMobileMenu);
    document.getElementById('btn-close-mobile-menu')?.addEventListener('click', closeMobileMenu);

    // Search palette trigger
    document.getElementById('search-trigger')?.addEventListener('click', openSearchPalette);
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchPalette();
      }
      if (e.key === 'Escape') {
        closeSearchPalette();
        closeBookingModal();
        closeCreateLeadModal();
        closeLeadDetails();
        closeMeetingDetails();
      }
    });
    document.getElementById('palette-search-input')?.addEventListener('input', (e) => {
      renderPaletteResults(e.target.value);
    });

    // Notifications menu toggle
    const notifBtn = document.getElementById('btn-notifications');
    const notifMenu = document.getElementById('notifications-menu');
    notifBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      notifMenu?.classList.toggle('hidden');
      renderNotifications();
    });
    document.addEventListener('click', () => notifMenu?.classList.add('hidden'));

    document.getElementById('btn-clear-notifications')?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.notifications.forEach(n => n.unread = false);
      saveState();
      renderNotifications();
      document.getElementById('notif-badge')?.classList.add('hidden');
      showToast('Alla notiser markerade som lästa');
    });

    // Copy booking link buttons
    const handleCopyBooking = () => {
      navigator.clipboard.writeText('https://moteflow.se/boka/erik-svensson');
      showToast('Bokningslänk kopierad till urklipp!');
    };
    document.getElementById('btn-copy-sidebar-link')?.addEventListener('click', handleCopyBooking);
    document.getElementById('btn-share-booking-link')?.addEventListener('click', handleCopyBooking);

    // Leads Stage filter pills
    document.querySelectorAll('.stage-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.stage-filter-btn').forEach(b => {
          b.className = 'stage-filter-btn rounded-lg px-3 py-1.5 text-xs font-medium transition border bg-card hover:bg-muted text-muted-foreground';
        });
        btn.className = 'stage-filter-btn rounded-lg px-3 py-1.5 text-xs font-medium transition bg-primary text-primary-foreground';
        state.leadsFilter = btn.getAttribute('data-filter');
        renderLeads();
        if (window.lucide) lucide.createIcons();
      });
    });

    // Leads search input
    document.getElementById('leads-search-input')?.addEventListener('input', (e) => {
      state.leadsSearch = e.target.value;
      renderLeads();
      if (window.lucide) lucide.createIcons();
    });

    // Leads sort value button
    document.getElementById('btn-sort-value')?.addEventListener('click', () => {
      state.leadsSort = state.leadsSort === 'desc' ? 'asc' : 'desc';
      renderLeads();
      if (window.lucide) lucide.createIcons();
    });

    // Pipeline new deal button
    document.getElementById('btn-open-new-deal-modal')?.addEventListener('click', openCreateLeadModal);

    // Activity filter
    document.getElementById('activity-filter-select')?.addEventListener('change', () => {
      renderActivities();
      if (window.lucide) lucide.createIcons();
    });

    // Profile settings form submit
    document.getElementById('settings-profile-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      state.profile.name = document.getElementById('input-profile-name').value;
      state.profile.email = document.getElementById('input-profile-email').value;
      state.profile.company = document.getElementById('input-profile-company').value;
      state.profile.timezone = document.getElementById('input-profile-timezone').value;

      document.getElementById('profile-name-sidebar').textContent = state.profile.name;
      document.getElementById('profile-role-sidebar').textContent = `${state.profile.role} · ${state.profile.company}`;

      saveState();
      showToast('Inställningar sparade framgångsrikt!');
    });

    // Supabase inputs prefilling
    const savedSbUrl = localStorage.getItem('moteflow_supabase_url');
    const savedSbKey = localStorage.getItem('moteflow_supabase_anon_key');
    const sbUrlInput = document.getElementById('input-supabase-url');
    const sbKeyInput = document.getElementById('input-supabase-key');
    const sbBadge = document.getElementById('supabase-status-badge');
    if (sbUrlInput && savedSbUrl) sbUrlInput.value = savedSbUrl;
    if (sbKeyInput && savedSbKey) sbKeyInput.value = savedSbKey;
    if (savedSbUrl && savedSbKey && sbBadge) {
      sbBadge.textContent = 'Ansluten till Supabase';
      sbBadge.className = 'rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 border border-emerald-300';
    }

    // Integration connect buttons
    document.querySelectorAll('.btn-toggle-integration').forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.getAttribute('data-integration');
        if (btn.textContent === 'Anslut') {
          btn.textContent = 'Hantera';
          btn.className = 'rounded bg-success-soft px-2.5 py-1 text-xs font-semibold text-success';
          showToast(`${name} ansluten och synkad!`);
        } else {
          showToast(`Öppnar inställningar för ${name}`);
        }
      });
    });

    // Calendar week navigation buttons
    document.getElementById('btn-prev-week')?.addEventListener('click', () => {
      showToast('Visar föregående vecka');
    });
    document.getElementById('btn-next-week')?.addEventListener('click', () => {
      showToast('Visar nästa vecka');
    });
    document.getElementById('btn-today-week')?.addEventListener('click', () => {
      renderCalendar();
      showToast('Återgick till aktuell vecka');
    });
  }

  function renderNotifications() {
    const list = document.getElementById('notifications-list');
    if (!list) return;

    list.innerHTML = state.notifications.map(n => `
      <div class="flex items-start gap-2.5 p-2 rounded-lg hover:bg-muted ${n.unread ? 'bg-primary/5 font-medium' : ''}">
        <span class="mt-1 h-2 w-2 rounded-full ${n.unread ? 'bg-primary' : 'bg-transparent'} shrink-0"></span>
        <div class="flex-1 min-w-0">
          <p class="text-xs text-foreground truncate">${n.title}</p>
          <p class="text-[10px] text-muted-foreground">${n.time}</p>
        </div>
      </div>
    `).join('');
  }

  // --- DRAG AND DROP HANDLERS FOR PIPELINE ---
  let draggedLeadId = null;

  function handleDragStart(e, leadId) {
    draggedLeadId = leadId;
    e.dataTransfer.setData('text/plain', leadId);
    e.dataTransfer.effectAllowed = 'move';
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const col = e.currentTarget;
    col.classList.add('drag-over');
  }

  function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
  }

  function handleDrop(e, targetStage) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    if (!draggedLeadId) return;

    updateLeadStage(draggedLeadId, targetStage);
    draggedLeadId = null;
  }

  // --- PUBLIC API EXPOSED ON WINDOW ---
  window.MoteFlow = {
    toggleTask,
    openLeadDetails,
    closeLeadDetails,
    openMeetingDetails,
    closeMeetingDetails,
    updateLeadStage,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    openQuickAddDeal: (stage) => {
      openCreateLeadModal();
      const stageSelect = document.getElementById('lead-stage');
      if (stageSelect) stageSelect.value = stage;
    },
    handleSlotClick: (day, hour) => {
      const dates = ['2026-10-19', '2026-10-20', '2026-10-21', '2026-10-22', '2026-10-23'];
      const date = dates[day] || '2026-10-22';
      const hourNum = parseInt(hour.split(':')[0]);
      const nextHour = (hourNum + 1 < 10 ? '0' : '') + (hourNum + 1) + ':00';
      const slot = `${hour} - ${nextHour}`;
      openBookingModal(null, date, slot);
    },
    selectPaletteLead: (leadId) => {
      closeSearchPalette();
      navigate('leads');
      setTimeout(() => openLeadDetails(leadId), 100);
    },
    selectPaletteMeeting: (meetingId) => {
      closeSearchPalette();
      navigate('kalender');
      setTimeout(() => openMeetingDetails(meetingId), 100);
    }
  };

  // --- SUPABASE SETTINGS HANDLER ---
  window.saveSupabaseSettings = function() {
    const url = document.getElementById('input-supabase-url')?.value.trim() || '';
    const key = document.getElementById('input-supabase-key')?.value.trim() || '';
    if (!url || !key) {
      showToast('Ange både Supabase Project URL och Anon Key', 'error');
      return;
    }
    if (window.MoteFlowDB) {
      window.MoteFlowDB.setCredentials(url, key);
      const badge = document.getElementById('supabase-status-badge');
      if (badge) {
        badge.textContent = 'Ansluten till Supabase';
        badge.className = 'rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 border border-emerald-300';
      }
      showToast('✅ Supabase-databas ansluten framgångsrikt!');
      if (window.confetti) confetti({ particleCount: 60, spread: 60 });
    }
  };

  // --- BOOTSTRAP APP ---
  document.addEventListener('DOMContentLoaded', () => {
    initRouter();
    initEvents();
    if (window.lucide) lucide.createIcons();
  });

})();
