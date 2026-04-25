export const INPUT_MODES = {
  IDLE: 'IDLE',
  DECISION: 'DECISION',
  ACTION: 'ACTION',
  DISCUSSION: 'DISCUSSION',
};

// Initial empty FSM state inside actionable mode
export const ACTION_STEPS = {
  TEXT: 'TEXT',
  ASSIGNEE: 'ASSIGNEE',
  DUE_DATE: 'DUE_DATE',
  PRIORITY: 'PRIORITY',
};

// Static list of possible assignees for the demo
export const ASSIGNEES = ['Jane', 'John', 'Alice', 'Bob', 'CurrentUser'];

export const PRIORITIES = ['low', 'medium', 'high'];

// Utility to generate IDs
export const generateId = () => Math.random().toString(36).substring(2, 9);
