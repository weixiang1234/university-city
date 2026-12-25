// Map coordinates use the original SVG's 1000 × 620 viewBox.
// Locations are symbolic; Maker District and Campus Commons extend the original city.
const cityLocations = {
  engineering: {
    camera: [205, 88, 750, 465],
    places: [
      { id: 'g1-tower', title: 'G1 Research Tower', point: [508, 172], camera: [270, 75, 480, 297.6] },
      { id: 'robotics-arena', title: 'Robotics Arena', point: [693, 394], camera: [533, 295, 330, 204.6] },
      { id: 'embedded-lab', title: 'Embedded Sensing Lab', point: [354, 355], camera: [194, 255, 320, 198.4] },
      { id: 'robotx-lab', title: 'RobotX Maritime Lab', point: [535, 456], camera: [365, 350, 340, 210.8] },
      { id: 'electronics-workshop', title: 'Electronics Workshop', point: [465, 300], camera: [310, 207, 310, 192.2] }
    ]
  },
  innovation: {
    camera: [200, 34, 450, 279],
    places: [
      { id: 'singtel-hub', title: 'Singtel Innovation Hub', point: [478, 120], camera: [330, 31, 300, 186] },
      { id: 'ttsh-hub', title: 'TTSH Collaboration Centre', point: [338, 213], camera: [188, 120, 300, 186] }
    ]
  },
  industry: {
    camera: [625, 200, 375, 232.5],
    places: [
      { id: 'micron-centre', title: 'Micron Industry Centre', point: [781, 298], camera: [640, 209, 290, 179.8] },
      { id: 'research-teaching', title: 'Research & Teaching Centre', point: [866, 337], camera: [700, 244, 300, 186] }
    ]
  },
  memories: {
    camera: [0, 189, 390, 241.8],
    places: [
      { id: 'travel-pavilion', title: 'Travel Pavilion', point: [254, 303], camera: [120, 220, 270, 167.4] },
      { id: 'friendship-garden', title: 'Friendship Garden', point: [163, 326], camera: [29, 243, 270, 167.4] }
    ]
  },
  milestones: {
    camera: [480, 130, 350, 217],
    places: [
      { id: 'recognition-monument', title: 'Recognition Monument', point: [649, 211], camera: [522, 132, 255, 158.1] },
      { id: 'leadership-plaza', title: 'Leadership & Competitions', point: [602, 260], camera: [473, 181, 260, 161.2] },
      { id: 'graduation-landmark', title: 'Graduation Landmark', point: [691, 265], camera: [561, 185, 260, 161.2] }
    ]
  },
  projects: {
    camera: [12, 35, 320, 198.4],
    places: [
      { id: 'game-studio', title: 'Game AI Studio', point: [172, 92], camera: [52, 28, 240, 148.8] },
      { id: 'ai-workshop', title: 'Autonomous Systems Lab', point: [172, 146], camera: [52, 72, 240, 148.8] }
    ]
  },
  campus: {
    camera: [660, 12, 320, 198.4],
    places: [
      { id: 'campus-services', title: 'Campus Services Hall', point: [820, 72], camera: [700, 12, 240, 148.8] },
      { id: 'facilitation-hall', title: 'Events & Facilitation Pavilion', point: [867, 105], camera: [747, 31, 240, 148.8] },
      { id: 'community-centre', title: 'Community & Societies Centre', point: [820, 132], camera: [700, 58, 240, 148.8] }
    ]
  }
};
