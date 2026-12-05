// Starting key points for each project, keyed by Firestore project id.
// A project's own "highlights" (set in the admin page) always win over these.
export const DEFAULT_HIGHLIGHTS = {
    "1MrjCIxVHKAVpYdyO7a2": [
        "Ocean surface simulated on the GPU with a custom inverse FFT",
        "Waves built from a Phillips spectrum driven by wind speed, direction and gravity",
        "Foam comes from the wave geometry (Jacobian determinant), not a painted texture",
        "CPU sampling layer with async GPU readback, so gameplay can query the water"
    ],
    "ENiNoqjMHOWoGbyN3QZF": [
        "Movement in every direction plus pitch, yaw and roll",
        "Boost, anti-gravity hover and dampeners",
        "Auto-fly mode",
        "HUD showing speed, altitude and flight settings"
    ],
    "EUj6leE9IaplVK6BAiWd": [
        "No textures or heightmaps: every dune and ripple is generated in the shader",
        "One height function drives both the mesh and the per-pixel normals",
        "Wind ripples on windward faces, avalanche streaks down the slip faces",
        "Radial terrain mesh that keeps detail near the camera, with about 50 material settings"
    ],
    "KxRkDdBWpppuU1CFQvvm": [
        "A separate spring-joint grapple on each mouse button",
        "Aim assist and anchor markers",
        "Reel ropes in and out, and swing momentum carries into the air",
        "Ropes fire with a wave that settles into a straight line"
    ],
    "cRGY20qcrdYiDcD4hKlN": [
        "Objects float on the moving FFT ocean waves",
        "Set an object's density and the script works out its mass and how it floats",
        "Samples the ocean on the CPU instead of reading back from the GPU system",
        "Boat mode that locks to the surface, plus drag, gravity and stability settings"
    ],
    "j3mCbiRC6UxHGGuPy81t": [
        "Works with any number of legs",
        "Arc-shaped raycasts find the ground, so the legs adapt to uneven terrain",
        "Each leg steps only when it gets too far from its target",
        "Body position and tilt follow the average of the feet"
    ],
    "l3o3uqyUagWEhdYUE3LS": [
        "Plain HTML, CSS and JavaScript, no frameworks",
        "Projects and page text stored in Firebase Firestore",
        "Admin page for adding projects, uploading media and editing every page",
        "Skill levels on the Skills page are worked out from the projects"
    ],
    "oqaerCkGhOjDDxVybtxL": [
        "Windows desktop app made of widgets for things I use every day",
        "Bank balance and spending read from forwarded SMS alerts, with budget warnings",
        "Spotify controls with synced lyrics, and offline prayer times with reminders",
        "iCloud calendar and Canvas assignments, with quiz dates added automatically"
    ]
};
