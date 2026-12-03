import { Vector3 } from 'three';

/**
 * Continuous 8-Chapter Cinematic Camera Waypoints
 * Sequential -Z journey with sweeping X/Y curves so scrolling down glides
 * smoothly forward through every 3D world and scrolling up reverses cleanly.
 */
export const CHAPTER_CAMERA_WAYPOINTS = [
  // 0: Introduction
  {
    id: 'intro',
    position: new Vector3(0, 0.25, 8.2),
    target: new Vector3(0, 0, -1.5),
    fov: 48,
  },
  // 1: Workspace
  {
    id: 'workspace',
    position: new Vector3(0, 0.85, -8.5),
    target: new Vector3(0, -0.15, -18),
    fov: 46,
  },
  // 2: AI Universe
  {
    id: 'ai-universe',
    position: new Vector3(1.1, 0.65, -26.2),
    target: new Vector3(0, 0, -36),
    fov: 45,
  },
  // 3: Projects
  {
    id: 'projects',
    position: new Vector3(7.5, 0.85, -44),
    target: new Vector3(7.5, 0, -54),
    fov: 45,
  },
  // 4: Experience (Career)
  {
    id: 'career',
    position: new Vector3(12.5, 3.2, -62),
    target: new Vector3(12.5, 2.8, -72),
    fov: 45,
  },
  // 5: Achievements
  {
    id: 'achievements',
    position: new Vector3(5.5, 3.8, -80),
    target: new Vector3(5.5, 3.4, -90),
    fov: 45,
  },
  // 6: My Story
  {
    id: 'story',
    position: new Vector3(-3.5, 2.1, -98),
    target: new Vector3(-3.5, 1.8, -108),
    fov: 46,
  },
  // 7: Contact
  {
    id: 'contact',
    position: new Vector3(0, 0.7, -115.5),
    target: new Vector3(0, 0, -126),
    fov: 48,
  },
];

export const CHAPTER_WORLD_CENTERS = [
  [0, 0, -1.5],     // 0: Intro
  [0, 0, -18],      // 1: Workspace
  [0, 0, -36],      // 2: AI Universe
  [7.5, 0, -54],    // 3: Projects
  [12.5, 2.8, -72], // 4: Career
  [5.5, 3.4, -90],  // 5: Achievements
  [-3.5, 1.8, -108],// 6: Story
  [0, 0, -126],     // 7: Contact
];

export default CHAPTER_CAMERA_WAYPOINTS;
