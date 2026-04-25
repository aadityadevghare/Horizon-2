import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const calculateHealth = (entries) => {
  if (!entries || entries.length === 0) return 0;
  let score = 0;
  
  // Categorize entries (Robust check for both singular and plural)
  const decisions = entries.filter((e) => ['decision', 'decisions'].includes(e.type?.toLowerCase()));
  const actions = entries.filter((e) => ['action', 'action items'].includes(e.type?.toLowerCase()));
  const discussions = entries.filter((e) => ['discussion', 'discussions'].includes(e.type?.toLowerCase()));
  const customItems = entries.filter((e) => !['decision', 'decisions', 'action', 'action items', 'discussion', 'discussions'].includes(e.type?.toLowerCase()));
  
  // Base scoring
  score += decisions.length * 20; // Decisions are high value
  
  actions.forEach(a => {
    if (a.assignee && a.assignee !== 'Unassigned') {
      score += 15; // Assigned actions are great
    } else {
      score += 5;
    }
  });

  // Custom categories provide unique value
  score += customItems.length * 10;
  
  // Discussions add context but shouldn't dominate
  score += Math.min(20, discussions.length * 4);
  
  // Penalty for too much talk without action/decision
  if (discussions.length > (decisions.length + actions.length + customItems.length) * 2) {
    score -= 15;
  }
  
  return Math.max(0, Math.min(100, score));
};

const today = new Date().toISOString();
const initialEntries = [
  { id: '1', type: 'decision', text: 'Approve new design system', timestamp: today },
  { id: '2', type: 'action', text: 'Schedule review meeting', assignee: 'Jane', dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], priority: 'high', status: 'open', timestamp: today },
  { id: '3', type: 'discussion', text: 'Performance bottlenecks in frontend', timestamp: today }
];

export const useStore = create(
  persist(
    (set, get) => ({
      entries: initialEntries,
      sessions: [
        { date: '2026-04-24', healthScore: 78, completionRate: 80 },
        { date: '2026-04-23', healthScore: 85, completionRate: 90 },
        { date: '2026-04-22', healthScore: 65, completionRate: 60 },
        { date: '2026-04-21', healthScore: 92, completionRate: 100 },
        { date: '2026-04-20', healthScore: 74, completionRate: 75 },
        { date: '2026-04-19', healthScore: 88, completionRate: 85 },
        { date: '2026-04-18', healthScore: 81, completionRate: 80 },
      ],
      isComplete: false,
      isAnalyzing: false,
      showConfetti: false,
      searchTerm: '',
      healthScore: calculateHealth(initialEntries),
      filters: {
        myItems: false,
        overdue: false,
        highPriority: false,
      },
      theme: 'light',
      currentUser: 'CurrentUser',
      customHeadings: [
        { key: 'D', label: 'Decisions', type: 'decision' },
        { key: 'A', label: 'Action Items', type: 'action' },
        { key: 'I', label: 'Discussions', type: 'discussion' }
      ],

      addCustomHeading: (heading) => set((state) => ({
        customHeadings: [...state.customHeadings, heading]
      })),
      removeCustomHeading: (key) => set((state) => ({
        customHeadings: state.customHeadings.filter(h => h.key !== key)
      })),

      setTheme: (theme) => set({ theme }),
      setSearchTerm: (term) => set({ searchTerm: term }),
      toggleFilter: (filterKey) =>
        set((state) => ({
          filters: { ...state.filters, [filterKey]: !state.filters[filterKey] },
        })),

      addEntry: (entry) =>
        set((state) => {
          const newEntries = [entry, ...state.entries];
          return { 
            entries: newEntries,
            healthScore: calculateHealth(newEntries),
            filters: {
              myItems: false,
              overdue: false,
              highPriority: false,
            },
            searchTerm: ''
          };
        }),

      removeEntry: (id) =>
        set((state) => {
          const newEntries = state.entries.filter((e) => e.id !== id);
          return { 
            entries: newEntries,
            healthScore: calculateHealth(newEntries)
          };
        }),

      updateEntry: (id, updates) =>
        set((state) => {
          const newEntries = state.entries.map((e) => (e.id === id ? { ...e, ...updates } : e));
          return { 
            entries: newEntries,
            healthScore: calculateHealth(newEntries)
          };
        }),

      reorderActions: (newActionIds) =>
        set((state) => {
          const allEntries = [...state.entries];
          const actionsMap = new Map();
          allEntries.forEach(e => {
            if (e.type === 'action') actionsMap.set(e.id, e);
          });

          const reorderedActions = newActionIds.map(id => actionsMap.get(id));
          let actionIndex = 0;
          const newEntries = allEntries.map(e => {
            if (e.type === 'action') return reorderedActions[actionIndex++];
            return e;
          });
          
          return { 
            entries: newEntries,
            healthScore: calculateHealth(newEntries)
          };
        }),

      completeSession: () => {
        const { healthScore } = get();
        set({ isAnalyzing: true });
        
        // Play success sound
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
          osc.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.5); // C6
          gain.gain.setValueAtTime(0.1, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
          osc.start();
          osc.stop(ctx.currentTime + 0.5);
        } catch(e) {}

        setTimeout(() => {
          set({ isAnalyzing: false, isComplete: true });
          if (healthScore >= 90) {
            set({ showConfetti: true });
            setTimeout(() => set({ showConfetti: false }), 5000);
          }
        }, 3000); // 3 seconds of AI analysis simulation
      },
      
      clearToday: () => set({ entries: [], isComplete: false, showConfetti: false, healthScore: 0 }),
      setShowConfetti: (val) => set({ showConfetti: val })
    }),
    {
      name: 'project-debrief-storage-v2',
    }
  )
);
