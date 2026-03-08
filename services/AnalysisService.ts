
import { TaskMetrics, CognitiveLoad, SessionResult } from '../types';

export const analyzeMetrics = (tasks: TaskMetrics[]): { score: number; category: CognitiveLoad } => {
  // Simple heuristic scoring for a minor project
  // Low Load: Completion time < 30s, clicks < 5, idle < 5s
  // High Load: Completion time > 90s, clicks > 20, idle > 15s, or erratic scrolling

  let totalScore = 0;

  tasks.forEach(t => {
    let taskScore = 0;
    
    // Time factor
    if (t.completionTime > 60) taskScore += 2;
    else if (t.completionTime > 30) taskScore += 1;

    // Click intensity
    if (t.clickCount > 15) taskScore += 2;
    else if (t.clickCount > 8) taskScore += 1;

    // Idle patterns (suggests hesitation/overload)
    if (t.idleTime > 10) taskScore += 2;
    else if (t.idleTime > 5) taskScore += 1;

    // Scroll speed (erratic/too fast might mean skimming/panic)
    if (t.avgScrollSpeed > 1000) taskScore += 1;

    totalScore += taskScore;
  });

  const avgScore = totalScore / tasks.length;
  
  let category = CognitiveLoad.LOW;
  if (avgScore > 3.5) category = CognitiveLoad.HIGH;
  else if (avgScore > 1.5) category = CognitiveLoad.MEDIUM;

  return { score: avgScore, category };
};

export const saveSession = (result: SessionResult) => {
  const history = JSON.parse(localStorage.getItem('load_history') || '[]');
  history.push(result);
  localStorage.setItem('load_history', JSON.stringify(history));
};
