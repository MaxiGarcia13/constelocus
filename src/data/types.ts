export interface Star {
  id: string;
  name: string;
  raHours: number;
  decDegrees: number;
  magnitude: number;
  aliases?: string[];
}

export interface Constellation {
  id: string;
  name: string;
  genitive: string;
  mythology: string;
  brightestStarId: string;
  lines: Array<[string, string]>;
  memberStarIds: string[];
  aliases?: string[];
}
