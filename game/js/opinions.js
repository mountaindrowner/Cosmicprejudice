// opinions.js: what Miss Elizabeth Bennet thinks of Mr. Darcy, and what he thinks of her, written small at the foot of every chapter's card.
// Neither ever sees the other's. Hers is always sure of itself; his is the only place in which he says what is the matter with him, or why it should be her.
'use strict';
{
  const OF = {   // chapter: [hers, his], as things stand when it opens
    3: ['Disagreeable.', 'Tolerable.'],
    4: ['Disagreeable, and always looking at one.', 'Tolerable. Rather fine eyes.'],
    5: ['Odd, as well as disagreeable.', 'She opened the window, and it went down. It has never gone down for me.'],
    6: ['Not worth a thought.', 'I listened to her, and forgot to listen for it.'],
    7: ['The worst of men. I have it from Mr. Wickham.', 'When she laughs, they draw back.'],
    8: ['He smiled once. It proves nothing.', 'What was she going to say?'],
    9: ['Good riddance.', 'Gone to London, to think of something else.'],
    10: ['Not mentioned.', 'Not mentioned. Twice, to-day.'],
    11: ['He will be in Kent. How provoking.', 'I shall be in Kent. By the merest chance.'],
    12: ['He parted Jane and Mr. Bingley.', 'I have struggled since November. November is winning.'],
    13: ['The last man in the world.', 'She came away from the glass when I asked her.'],
    14: ['I never knew him at all.', 'She was right about most of it.'],
    15: ['Best not thought of. Particularly at his own house.', 'Go home. She will not be there.'],
    16: ['I should like to hear him laugh again.', 'She laughed, and the water lay quite still.'],
    17: ['Now I shall never see him again.', 'I know the house. I know the way down.'],
    18: ['No word. I did not expect one.', 'She is not to know.'],
    19: ['He went down there himself.', 'She will notice the grey.'],
    20: ['He looked at his plate. So did I.', 'She smiled. I had not provided against that.'],
    21: ['I would not promise to refuse him.', 'My aunt is furious. There is hope.'],
    22: ['The very best of men. I always said so.', 'She has never once said so.'],
    23: ['Tolerable.', 'Tolerable.'],
  };
  for (const k in OF) if (CHAPTERS[k - 1]) CHAPTERS[k - 1].of = OF[k];
}
