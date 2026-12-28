export type LeadScore = 'HOT' | 'WARM' | 'COLD';

export function scoreLead(data: {
  timeline: string;       // 'immediate' | '1-3_months' | 'exploring'
  budgetMatches: boolean;
}): LeadScore {
  if (data.timeline === 'immediate' && data.budgetMatches) return 'HOT';
  if (data.timeline === '1-3_months' && data.budgetMatches) return 'WARM';
  return 'COLD';
}