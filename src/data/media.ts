export type TradeId = 'electric' | 'construction';

export interface RealWorkPhoto {
  /** Path under public/, such as /work/electric/panel-livingston.jpg */
  src: string;
  alt: string;
  caption: string;
  town: string;
  scope: string;
}

/** The gallery stays off the page until a trade has at least one real job photo. */
export const realWorkPhotos: Record<TradeId, RealWorkPhoto[]> = {
  electric: [],
  construction: [],
};

/** The reviews link stays off the page until a trade has its Google Business Profile URL. */
export const googleReviewsUrl: Record<TradeId, string | null> = {
  electric: null,
  construction: null,
};

/** About Brightside shows Nicole and Justin's photo beside the shared copy. */
export const ownerPhoto: { src: string; alt: string } | null = {
  src: '/images/nicole-justin-crop.jpg',
  alt: 'Nicole and Justin West',
};
