// Jawad's game (repo jawadjalal/roblox). The build that plays in a browser lives at /inkshade, served by a project route
// on the host, so it is not a page of this site. The pictures are taken from the game itself.
export const GAME = {
  name: "Inkshade",
  play: "/inkshade",
  line: "Climb a tower of living ink with your own Shadow at your side.",
  shots: [
    { id: "title", alt: "The Inkshade title screen: a runner with a red scarf under the logo" },
    { id: "town", alt: "The ink town, with the runner facing the gate of the tower" },
    { id: "fight", alt: "A fight: an ink beast clawing at the runner above the climb" },
    { id: "climb", alt: "Running a ledge between walls of printed pages" },
  ],
} as const;
