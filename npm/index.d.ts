export interface CMTCostResult {
  makingCost: number;
  trims: number;
  packaging: number;
  cmtCost: number;
  perDozenCmt: number;
  perHundredCmt: number;
}

export interface CountryCMTResult extends CMTCostResult {
  country: string;
  cpm: number;
}

export interface MarginResult {
  cost: number;
  margin: number;
  finalPrice: number;
}

export function calculateCMTCost(params: {
  sam: number;
  cpm: number;
  efficiency: number;
  trims?: number;
  packaging?: number;
}): CMTCostResult;

export function calculateCPM(params: {
  monthlyCost: number;
  workers: number;
  hoursPerDay: number;
  workingDays: number;
}): number;

export function calculateMakingCost(params: {
  sam: number;
  cpm: number;
  efficiency: number;
}): number;

export function estimateCMTByCountry(params: {
  sam: number;
  country: string;
  efficiency: number;
  trims?: number;
  packaging?: number;
}): CountryCMTResult;

export function compareByCountry(params: {
  sam: number;
  efficiency: number;
  trims?: number;
  packaging?: number;
  countries: string[];
}): CountryCMTResult[];

export function addMargin(cost: number, marginPercent: number): MarginResult;

export const COUNTRY_CPM_DEFAULTS: Record<string, number>;
