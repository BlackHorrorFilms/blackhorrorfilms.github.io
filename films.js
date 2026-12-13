/*
  BLACKHORRORFILMS — film list
  ---------------------------------------------
  To add a new film, copy one block below and change:
    id        -> the part after youtu.be/ (or after watch?v=) in the YouTube link
    title     -> the film's name
    kind      -> a short label shown under the title
    released  -> upload date, YYYY-MM-DD (newest film becomes the featured one)
    runtime   -> length shown on the card
    tagline   -> one creepy line
    synopsis  -> a short description
    tags      -> a few labels
    trailer   -> optional: { id: "...", runtime: "0:45" } for the film's trailer
                 (add vertical: true if the trailer is a vertical YouTube Short)
    bts       -> optional: a behind-the-scenes video hosted on the site, e.g.
                 bts: { file: "videos/x-behind-the-scenes.mp4", poster: "posters/x-bts.jpg", runtime: "2:03" }
                 (can also have its own synopsis). Shows a "Behind the Scenes" button.
    imdb      -> optional: the film's IMDb page, shows a "View on IMDb" button
    file      -> optional: a video file in the site's "videos" folder, e.g. "videos/my-film.mp4".
                 The site then plays that file instead of the YouTube video (the YouTube
                 id is still used for the thumbnail and the "Watch on YouTube" link).
                 Use MP4 (H.264) and keep each file under 100 MB, GitHub's limit.
                 Longer films go in as a streaming playlist instead ("videos/name/index.m3u8"),
                 cut into small pieces with ffmpeg, like The Mourning Hill.
    director  -> optional: who directed it, from the credits, shown under Now Playing,
                 e.g. director: "Noah Brown" (or a list: ["Name One", "Name Two"])
    cast      -> optional: who's in it, shown under Now Playing, e.g.
                 cast: [ { name: "Noah Brown", role: "Daniel Blake" }, { name: "Someone" } ]
                 (role can be left out)
    poster    -> optional: your own thumbnail image in the "posters" folder (16:9 works best),
                 used instead of the YouTube thumbnail on the cards, hero and player.
    siteOnly  -> add `siteOnly: true` for a film that isn't on YouTube at all (it needs a `file`
                 and a `poster`, and its id can be any short name, like "still-one").
    warning   -> optional: a content warning shown over the player. The film won't play
                 until the viewer clicks "I understand, play".
    youtubeOnly -> add `youtubeOnly: true` if YouTube won't let the video play on
                   other sites (age-restricted, or embedding turned off). The site
                   then opens it on YouTube instead of in the player.

  SERIES: a film can be an episode of a series. Give it
    series    -> the series key from window.SERIES below (e.g. "the-locust")
    episode   -> its episode number
  Episodes pick up the series' name, label, tagline and tags automatically,
  and show up together on one series card with an episode list.
*/
window.SERIES = {
  "the-locust": {
    title: "The Locust",
    kind: "Horror Series",
    tagline: "Something in this town is feeding.",
    synopsis:
      "A creature has been killing people all around town, and nobody knows what it is. " +
      "Two boys are about to find out.",
    tags: ["Series", "Creature", "Small Town"],
    director: "Noah Brown"
  },
  "i-went-to-the-backrooms": {
    title: "I Went to the Backrooms",
    kind: "Horror Series · by Carson Winder",
    tagline: "Every level is worse than the last.",
    synopsis:
      "Carson noclips out of reality and into the Backrooms, then keeps falling deeper: " +
      "from the endless yellow halls of Level 0 to a parking garage, an attic, the Poolrooms " +
      "and finally the PAC-Rooms. A found-footage horror comedy by Carson Winder.",
    tags: ["Series", "Backrooms", "Found Footage"],
    imdb: "https://www.imdb.com/title/tt43012871/",
    // From the series' IMDb page
    director: "Carson Winder",
    cast: [ { name: "Carson Winder", role: "Carson" } ]
  }
};

window.FILMS = [
  // I Went to the Backrooms, by Carson Winder (episodes 2 to 5 are on his BuiltLord channel)
  {
    id: "_EZDtQOOIMw",
    series: "i-went-to-the-backrooms",
    episode: 1,
    title: "Level 0 - The Backrooms",
    // The full version Carson sent, hosted on the site (YouTube has a shorter 1:33 cut)
    file: "videos/i-went-to-the-backrooms-1.mp4",
    poster: "posters/i-went-to-the-backrooms.jpg?v=2", // the series thumbnail
    released: "2026-05-10",
    runtime: "2:33",
    synopsis: "Carson slips through the floor of the real world and wakes up in Level 0: endless yellow rooms, buzzing lights, and something that isn't alone."
  },
  {
    id: "9GFymiTIo0o",
    series: "i-went-to-the-backrooms",
    episode: 2,
    title: "Level 1 - The Parking Garage",
    released: "2026-05-21",
    runtime: "1:34",
    synopsis: "Welcome to Level 1. Carson escapes the yellow halls and finds himself in a dark, empty parking garage."
  },
  {
    id: "75QJsoqKp1w",
    series: "i-went-to-the-backrooms",
    episode: 3,
    title: "Level 19 - The Attic",
    released: "2026-05-27",
    runtime: "0:49",
    synopsis: "Welcome to Level 19. The next door leads up into an attic that goes on far longer than any attic should."
  },
  {
    id: "ggpabbbRJKI",
    series: "i-went-to-the-backrooms",
    episode: 4,
    title: "Level 37 - The Pools",
    released: "2026-06-02",
    runtime: "0:47",
    synopsis: "Carson finds the Poolrooms: still water, white tiles, and no way back the way he came."
  },
  {
    id: "iZzNkUJJQP4",
    series: "i-went-to-the-backrooms",
    episode: 5,
    title: "Level PAC - The Pac-Rooms",
    released: "2026-06-25",
    runtime: "1:07",
    synopsis: "Carson gets trapped in the PAC-Rooms, a maze with something hungry chasing him through it."
  },
  {
    id: "96Em74_8q28",
    title: "The Breathing Walls",
    kind: "Feature Film · A Zakfilms Production",
    released: "2026-12-12",
    runtime: "1:00:09",
    tagline: "Something is living behind the walls.",
    synopsis:
      "Harry and his mother, Jannie, have just moved into a new home. But when Jannie leaves for a " +
      "business trip to the UK, Harry starts hearing strange noises behind the walls, and the sounds " +
      "are only the beginning. Made by our friend Zachary Shafer of Zakfilms.",
    tags: ["Feature Film", "Sci-Fi", "Zakfilms"],
    trailer: { id: "P8GI9CyYWuE", runtime: "1:23" },
    imdb: "https://www.imdb.com/title/tt49888394/",
    // From the film's IMDb page, with the final cast confirmed by the filmmakers
    director: "Zachary Shafer",
    cast: [
      { name: "Zachary Shafer", role: "Harry" },
      { name: "Karen Shafer", role: "Jannie" },
      { name: "Martha Stewart", role: "The Woman" }
    ]
  },
  {
    id: "still-one", // not on YouTube, so this is just a name for the film's link
    title: "Still One",
    kind: "Short Film",
    released: "2026-12-04",
    runtime: "8:15",
    tagline: "Don't look away…",
    synopsis:
      "On his first night as a security guard at the local theater, Adrian Parker is stuck cleaning up " +
      "while his rude, aggressive colleague William Foster watches the cameras. Then something starts " +
      "coming after him out of the dark, and when William comes to check on the disturbance, he finds " +
      "himself face to face with a haunted mannequin.",
    tags: ["Short Film", "Mannequin", "Night Shift"],
    imdb: "https://www.imdb.com/title/tt52699517/",
    director: "Noah Brown",
    // From the film's end credits and its IMDb page
    cast: [
      { name: "Isaiah Green", role: "Adrian Parker" },
      { name: "Tuck Clyburn", role: "William Foster" }
    ],
    poster: "posters/still-one.jpg",
    file: "videos/still-one/index.m3u8",
    bts: {
      file: "videos/still-one-behind-the-scenes.mp4",
      poster: "posters/still-one-behind-the-scenes.jpg",
      runtime: "2:03",
      synopsis: "Go behind the scenes of Still One: the cast and crew at work on set, and the moments that didn't make the final cut."
    },
    // Only on this site, not on YouTube
    siteOnly: true
  },
  {
    id: "y_RmQXVsaMs",
    title: "The Mourning Hill",
    kind: "Feature Film · A Wendigo Film",
    released: "2026-09-25",
    runtime: "1:00:16",
    tagline: "What took his brother never stopped hunting.",
    synopsis:
      "In 1995, a young boy and his brother go out hunting, and something ambushes them in the woods. " +
      "Years later, the younger brother is haunted by the same thing that took his brother. " +
      "This is the full, uncut film, including the scenes removed from the YouTube version.",
    tags: ["Feature Film", "Wendigo", "Uncut"],
    trailer: { id: "HbVpW-i8BGc", runtime: "1:01" },
    imdb: "https://www.imdb.com/title/tt50828196/",
    director: "Noah Brown",
    // From the film's end credits and its IMDb page
    cast: [
      { name: "Aiden Fleshman", role: "Carter Brown" },
      { name: "Noah Brown", role: "Daniel Blake" },
      { name: "Isaiah Green", role: "Warden Johnson" },
      { name: "Levi Baker", role: "David Blake" },
      { name: "Lincoln Baker", role: "Young Daniel" },
      { name: "Brantley Fleshman", role: "Marcus Cowen" }
    ],
    poster: "posters/the-mourning-hill.jpg",
    // The uncut film, hosted on the site (480p, in small streaming pieces).
    file: "videos/the-mourning-hill/index.m3u8",
    warning:
      "This is the uncut version of The Mourning Hill, including scenes that were removed " +
      "from the YouTube release. It is intended for mature audiences. Viewer discretion is advised."
  },
  {
    id: "KK4K2Zpvtvw",
    series: "the-locust",
    episode: 2,
    title: "Episode Two",
    file: "videos/locust-episode-2.mp4",
    released: "2025-09-22",
    runtime: "3:48",
    tagline: "There's always an end, and there's always death.",
    synopsis:
      "Picking up just before the end of Episode One, Isaiah is dragged ten minutes back in time. " +
      "He finds a cop and begs him for help, and the rest unfolds."
  },
  {
    id: "4NgCQ3m-M58",
    series: "the-locust",
    episode: 1,
    title: "Episode One",
    released: "2025-08-29",
    runtime: "5:24",
    tagline: "Lock the doors. It's already in town.",
    synopsis:
      "After a very long day, two boys finally get home for the night. Then the warning comes: " +
      "a dangerous creature has been killing people all around town."
  },
  {
    id: "i6VT6vVqQ1Q",
    title: "The Backrooms",
    kind: "Live Action Short Film",
    released: "2026-04-15",
    runtime: "8:27",
    tagline: "Slip through reality in the wrong place, and you never slip back.",
    synopsis:
      "Endless yellow halls. The hum of fluorescent lights. Something else is in here with you. " +
      "Our first film with a green‑screen creature, and the first of several new projects on the way.",
    tags: ["Short Film", "Creature", "Liminal"],
    trailer: { id: "KMrxKP886hY", runtime: "0:45" },
    imdb: "https://www.imdb.com/title/tt50901058/",
    director: "Noah Brown",
    // From the film's IMDb page
    cast: [
      { name: "Noah Brown", role: "Jason Hicks" },
      { name: "Isaiah Green", role: "Lucas Walkman" },
      { name: "Aiden Fleshman" }
    ]
  },
  {
    id: "naP67B8sMWg",
    title: "Slender",
    kind: "Horror Movie",
    released: "2025-11-18",
    runtime: "8:33",
    tagline: "He gets in your head like a virus.",
    synopsis:
      "Like a computer virus that infects your hard drive, but instead of your hard drive, it's your brain. " +
      "Once you've seen him, you can't stop seeing him.",
    tags: ["Short Film", "Slender Man", "Psychological"],
    trailer: { id: "CooF8HuSorE", runtime: "0:13", vertical: true },
    director: "Noah Brown"
  }
];

/*
  SNEAK PEEKS: teasers for upcoming projects, shown in the "Sneak Peek" section,
  one panel per project (newest first). They aren't listed with the films.
  Each one is like a film: a YouTube id, or for a video hosted on the site a short name
  plus `file`, `poster` and `siteOnly: true`. `imdb` and `cast` are optional.
  Delete a project's block when it comes out.
*/
window.SNEAK_PEEK = [
  {
    id: "black-phone-2-intro", // hosted on the site, so this is just a name for its link
    project: "Black Phone 2: Welcome to Alpine",
    label: "Official Intro",
    status: "Coming Soon",
    released: "2026-12-13",
    runtime: "1:08",
    tagline: "The line was never disconnected.",
    synopsis:
      "The next BlackHorrorFilms project, a Dark Corner Production based on the motion picture " +
      "Black Phone 2. Snow is falling over Alpine, and this is its official intro.",
    tags: ["Coming Soon", "Next Project", "Alpine"],
    imdb: "https://www.imdb.com/title/tt53024441/",
    director: "Noah Brown",
    // From the intro's credits
    cast: [
      { name: "Noah Brown" },
      { name: "Tuck Clyburn" },
      { name: "Aiden Fleshman" },
      { name: "Lincoln Baker" },
      { name: "Mason Holland" },
      { name: "Carson Winder" }
    ],
    poster: "posters/black-phone-2.jpg",
    file: "videos/black-phone-2-intro.mp4",
    siteOnly: true
  },
  {
    id: "Wr6COtAo060",
    project: "IT: Return to Derry",
    label: "Official Opening Credits",
    status: "Coming Soon",
    released: "2026-10-27",
    runtime: "1:13",
    tagline: "Some towns never let you leave.",
    synopsis:
      "An upcoming BlackHorrorFilms project. These are its official opening credits, " +
      "and the crew thinks it's their best intro yet.",
    tags: ["Coming Soon", "Next Project", "Derry"],
    director: "Noah Brown",
    // YouTube doesn't allow this video to play on other websites (likely the music),
    // so the sneak peek opens on YouTube. Delete this line if that changes.
    youtubeOnly: true
  }
];

window.CHANNEL = {
  name: "BlackHorrorFilms",
  url: "https://www.youtube.com/@BlackHorrorFilms",
  subscribeUrl: "https://www.youtube.com/@BlackHorrorFilms?sub_confirmation=1"
};
