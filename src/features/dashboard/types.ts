export interface OccupancyPoint { time: number; count: number }
export interface DemographicsPoint { time: number; male: number; female: number }
export interface DemographicsSummary { male: number; female: number }
export interface DemographicsResult { series: DemographicsPoint[]; summary: DemographicsSummary }
