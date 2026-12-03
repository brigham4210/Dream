/* The books on the library wall, one line each, in the order they stand on the shelves (left to right, from the
   eye-level shelf of the left-hand bays down). A line '# Name' starts a series: it leaves a small gap on the shelf and
   names the series on the front covers of the books after it.
   [title, year, pages, colour, size, { author, cover }]
   - size is 'hc' (hardcover), 'ya' (young adult), 'mg' (middle grade) or 'nv' (novella), just for reference: on the shelf
     every book stands the same height. Pages decide how thick the
     spine is (they are approximate). The colours are simply chosen for each book, not taken from its real cover.
   - author is 'Brandon Sanderson' unless given.
   - cover: an image of the front cover to show when the book is pulled out. You can skip it: an image saved in Den/covers/
     as the title in lowercase with dashes (covers/the-way-of-kings.jpg, .webp or .png; leave out apostrophes, so
     covers/the-emperors-soul.jpg) is found on its own. Without an image, the book gets a drawn cover in the matching set: its colour, the author, a series medallion and the title.
   Add books anywhere in the list; they move along to make room. */
window.DEN_BOOKS = [
  '# Elantris',
  ['Elantris', 2005, 638, '#2f4a5c', 'hc'],
  ['The Emperor\'s Soul', 2012, 175, '#8c2f2a', 'nv'],
  '# Mistborn',
  ['Mistborn: The Final Empire', 2006, 541, '#3a3330', 'hc'],
  ['The Well of Ascension', 2007, 590, '#2f4560', 'hc'],
  ['The Hero of Ages', 2008, 572, '#6e2a22', 'hc'],
  ['Mistborn: Secret History', 2016, 160, '#8d7a5a', 'nv'],
  '# Mistborn: Wax and Wayne',
  ['The Alloy of Law', 2011, 332, '#7a5a3a', 'hc'],
  ['Shadows of Self', 2015, 383, '#3d4e5c', 'hc'],
  ['The Bands of Mourning', 2016, 448, '#5a3d2e', 'hc'],
  ['The Lost Metal', 2022, 530, '#2c4a52', 'hc'],
  '# Warbreaker',
  ['Warbreaker', 2009, 592, '#5b3a6a', 'hc'],
  '# The Stormlight Archive',
  ['The Way of Kings', 2010, 1007, '#3a5672', 'hc'],
  ['Words of Radiance', 2014, 1087, '#5d84a6', 'hc'],
  ['Edgedancer', 2016, 272, '#c9a65a', 'nv'],
  ['Oathbringer', 2017, 1243, '#a2482c', 'hc'],
  ['Dawnshard', 2020, 272, '#1f3f63', 'nv'],
  ['Rhythm of War', 2020, 1232, '#2e6f6a', 'hc'],
  ['Wind and Truth', 2024, 1344, '#c79b3e', 'hc'],
  '# The Cosmere Collection',
  ['Arcanum Unbounded', 2016, 672, '#2a2a33', 'hc'],
  '# The Secret Projects',
  ['Tress of the Emerald Sea', 2023, 483, '#3f7d5a', 'hc'],
  ['Yumi and the Nightmare Painter', 2023, 464, '#cf6f6a', 'hc'],
  ['The Sunlit Man', 2023, 432, '#d38a3a', 'hc'],
  '# The Cosmere',
  ['Isles of the Emberdark', 2025, 400, '#b5532f', 'ya'],
  // beyond the Cosmere
  '# The Rithmatist',
  ['The Rithmatist', 2013, 378, '#7a6a4a', 'ya'],
  '# The Reckoners',
  ['Steelheart', 2013, 386, '#3a3a3c', 'ya'],
  ['Firefight', 2015, 416, '#2e4f7a', 'ya'],
  ['Calamity', 2016, 421, '#9a2f2a', 'ya'],
  '# Skyward',
  ['Skyward', 2018, 513, '#2f5a8a', 'ya'],
  ['Starsight', 2019, 461, '#4a3a7a', 'ya'],
  ['Cytonic', 2021, 432, '#7a2f5a', 'ya'],
  ['Skyward Flight', 2022, 448, '#2a6a8a', 'ya'],
  ['Defiant', 2023, 451, '#c25a2a', 'ya'],
  '# Legion',
  ['Legion: The Many Lives of Stephen Leeds', 2018, 368, '#d8d2c4', 'hc'],
  '# Standalone',
  ['Snapshot', 2017, 112, '#4a4a4a', 'nv'],
  ['The Frugal Wizard\'s Handbook for Surviving Medieval England', 2023, 400, '#e0c27a', 'hc'],
  '# Alcatraz vs. the Evil Librarians',
  ['Alcatraz vs. the Evil Librarians', 2007, 308, '#c9302c', 'mg'],
  ['The Scrivener\'s Bones', 2008, 323, '#2f6fa8', 'mg'],
  ['The Knights of Crystallia', 2009, 320, '#3c8a4a', 'mg'],
  ['The Shattered Lens', 2010, 270, '#e0a82a', 'mg'],
  ['The Dark Talent', 2016, 288, '#6a3a8a', 'mg'],
  ['Bastille vs. the Evil Librarians', 2022, 304, '#d45a2a', 'mg'],
  '# The Wheel of Time',
  // The Wheel of Time, finished by Brandon Sanderson after Robert Jordan's death
  ['The Gathering Storm', 2009, 783, '#3a5a8a', 'hc', { author: 'Robert Jordan & Brandon Sanderson' }],
  ['Towers of Midnight', 2010, 843, '#5a3a5a', 'hc', { author: 'Robert Jordan & Brandon Sanderson' }],
  ['A Memory of Light', 2013, 909, '#3a2a22', 'hc', { author: 'Robert Jordan & Brandon Sanderson' }],
];
