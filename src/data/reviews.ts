import type { TradeId } from './media.ts';

export interface GoogleReview {
  author: string;
  quote: string;
}

export interface TradeReviews {
  rating: string;
  count: number;
  url: string;
  reviews: GoogleReview[];
}

/**
 * Curated 5-star Google reviews. Quotes and reviewer names are copied verbatim from
 * each business's Google listing. Update the rating and count when they change on Google.
 */
export const googleReviews: Record<TradeId, TradeReviews> = {
  electric: {
    rating: '4.7',
    count: 36,
    url: 'https://www.google.com/maps/place/Brightside+Electric+LLC/@30.5367213,-95.2650322,17z/data=!4m8!3m7!1s0xabafaa881940a7dd:0x6be426bf4e2bc66!8m2!3d30.5367213!4d-95.2650322!9m1!1b1!16s%2Fg%2F11rwpbgtlx',
    reviews: [
      {
        author: 'Beth Snodgrass',
        quote: 'Justin was wonderful to work with on some trouble shooting and small remodel electrical work at our home. Friendly, on time and very knowledgeable and helpful with both projects. Highly recommend!',
      },
      {
        author: 'New Horizon Church of the Nazarene',
        quote: 'Our church constructed a 1,200 sq ft educational building. Brightside Electric did a great job on the electrical work. Very professional, showed up when they said they would, everything to code. Very impressed.',
      },
      {
        author: 'Jaycee Hurt',
        quote: 'I would recommend brightside to everyone we know. My family and I were so worried about having to spend so much on a new breaker system and you guys came out and really knocked it out of the park! Great customer service, very timely, FANTASTIC prices and very communicative. Thank you so much!',
      },
    ],
  },
  construction: {
    rating: '5.0',
    count: 8,
    url: 'https://www.google.com/maps/place/Brightside+Construction+LLC/@30.5358183,-95.2643321,17z/data=!4m8!3m7!1s0x86476f5b343ea7ef:0xc27f3e5c17518a2!8m2!3d30.5358183!4d-95.2643321!9m1!1b1!16s%2Fg%2F11w43p6f0n',
    reviews: [
      {
        author: 'Sandy Lewis',
        quote: 'I needed a room addition so I contacted Brightside Construction. A faith-based, woman-owned, family-oriented company. They built me a warm and inviting room that is far better than I had hoped for. I would definitely recommend these guys.',
      },
      {
        author: 'Amber Williams',
        quote: 'I reached out to Brightside Construction to do a releveling job. They quickly came out to check out what needed to be done. They were very quick to get the job done. The communication between them was amazing. They had fair pricing and got the job done effectively and quickly. Very professional! Thank you Nicole and Justin West for getting the job done! I would recommend them to anyone.',
      },
      {
        author: 'Shelby Brown',
        quote: 'They are very honest and fairly priced. Also easy to work with. I would highly recommend them for all construction projects. They recently did drywall for me and it is so smooth and perfect',
      },
    ],
  },
};
