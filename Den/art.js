/* The art in the den: all of Vincent van Gogh's Sunflowers, the four cut-sunflower studies he painted in Paris in 1887
   and the vases of sunflowers from Arles, 1888 and 1889. They hang together on the wall above the record
   player (gallery.js). The images are public domain, from Wikimedia Commons, saved in Den/art/.
   Each line is [file in art/, title, place and year, where it is now]. */
window.DEN_ART = [
  ['1887-two-cut-sunflowers-met.jpg', 'Two Cut Sunflowers', 'Paris, 1887', 'The Metropolitan Museum of Art, New York'],
  ['1887-two-cut-sunflowers-a.jpg', 'Two Cut Sunflowers', 'Paris, 1887', ''],
  ['1887-two-cut-sunflowers-b.jpg', 'Two Cut Sunflowers', 'Paris, 1887', ''],
  ['1887-four-cut-sunflowers.jpg', 'Four Cut Sunflowers', 'Paris, 1887', 'Kröller-Müller Museum, Otterlo'],
  ['1888-three-sunflowers.jpg', 'Three Sunflowers in a Vase', 'Arles, 1888', 'Private collection'],
  ['1888-six-sunflowers.jpg', 'Six Sunflowers in a Vase', 'Arles, 1888', 'Destroyed in 1945'],
  ['1888-twelve-sunflowers-munich.jpg', 'Twelve Sunflowers in a Vase', 'Arles, 1888', 'Neue Pinakothek, Munich'],
  ['1888-fifteen-sunflowers-london.jpg', 'Sunflowers', 'Arles, 1888', 'The National Gallery, London'],
  ['1889-fifteen-sunflowers-tokyo.jpg', 'Sunflowers', 'Arles, 1889', 'Sompo Museum of Art, Tokyo'],
  ['1889-twelve-sunflowers-philadelphia.jpg', 'Sunflowers', 'Arles, 1889', 'Philadelphia Museum of Art'],
  ['1889-fifteen-sunflowers-amsterdam.jpg', 'Sunflowers', 'Arles, 1889', 'Van Gogh Museum, Amsterdam'],
].map(([file, title, made, where]) => ({ src: (window.DEN_DIR || '') + 'art/' + file, title, made, where }));
