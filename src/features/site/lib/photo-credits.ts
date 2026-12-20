// All imagery on the site is original or supplied with the project; no stock
// photo credits are required.

export interface PhotoCredit {
  photographer: string | null;
  photographer_url: string | null;
  source: string | null;
  source_url: string | null;
}

export const photoCredits: PhotoCredit[] = [];
