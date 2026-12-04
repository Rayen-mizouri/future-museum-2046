export const rooms = [
  { path: '/', short: 'Entrance', name: 'Museum Entrance', theme: 'museum' },
  { path: '/technology', short: 'Technology', name: 'Technology & AI', theme: 'technology', intro: 'From a computer in every pocket to machines that can help us create, move, and work.' },
  { path: '/environment', short: 'Climate', name: 'Climate & Environment', theme: 'environment', intro: 'Explore the tools we are building to power, feed, and restore a changing planet.' },
  { path: '/medicine', short: 'Medicine', name: 'Medicine & Human Health', theme: 'medicine', intro: 'Discover how new tools help us see, understand, and care for the human body.' },
  { path: '/space', short: 'Space', name: 'Space & Exploration', theme: 'space', intro: 'Follow the inventions that changed how we reach, observe, and explore space.' },
  { path: '/future', short: 'The Future', name: 'The Future', theme: 'future' },
]

// Bonus page: lives outside the six-room EROOM journey (no previous/next sequence, not counted in "x of 6").
export const bonus = { path: '/Cyber_Escape_Challenge', short: 'Cyber Escape Challenge', name: 'Archive Escape', theme: 'game', intro: 'A playable 3D cybersecurity escape set in the museum’s archive in 2089.' }
