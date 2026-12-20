// Copy for the credits page and the footer link to it. The facts come from public/credits.txt.
export const credits = {
  linkLabel: 'Credits',
  title: 'Credits',
  intro: 'One image on this site is the work of someone else, used under a Creative Commons licence.',
  work: {
    label: 'Work',
    title: 'Geass.svg',
    authorLabel: 'Author',
    author: 'Koveras',
    sourceLabel: 'Source',
    sourceText: 'Wikimedia Commons',
    sourceHref: 'https://commons.wikimedia.org/wiki/File:Geass.svg',
    licenceLabel: 'Licence',
    licenceText: 'CC BY-SA 3.0',
    licenceHref: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  changes:
    'The emblem path was adapted as a monochrome mask for the illuminated landscape. The adapted emblem is shared under the same licence.',
  back: 'Back to the site',
} as const;
