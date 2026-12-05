// Images that have smaller WebP copies in images/thumbs (name-800.webp and name-1600.webp).
// Regenerate this list when new copies are added; images not listed fall back to the original file.
const HAS_VARIANTS = new Set([
    "1788628231184-sda",
    "1788628312665-sad",
    "1788629226820-asd",
    "1788716301545-procedural-animation",
    "1788716344439-procedural-animation",
    "1788716614664-procedural-animation",
    "1788716715535-procedural-animation",
    "1788716809685-procedural-animation",
    "1788716823017-2-procedural-animation",
    "1788717874441-prototype-simple-ship-controller",
    "1788717884216-2-prototype-simple-ship-controller",
    "1789580650081-gpu-fft-ocean",
    "1789580657892-2-gpu-fft-ocean",
    "1789580866847-3-gpu-fft-ocean",
    "1789585719833-fft-ocean-bouyancy-system",
    "1789585793171-fft-ocean-bouyancy-system",
    "1789585809163-2-fft-ocean-bouyancy-system",
    "1789603110403-simple-dual-grappling-hook-movement",
    "1791061172686-personal-dashboard",
    "1791061175862-1-personal-dashboard",
    "1791061178645-2-personal-dashboard",
    "1794431570930-portfolio-website",
    "1794431570931-1-portfolio-website",
    "1794431570932-2-portfolio-website",
    "1794432338078-portfolio-website",
    "1794432340770-1-portfolio-website",
    "1794432342934-2-portfolio-website",
    "1794503828593-real-time-physics-engine",
    "1794503831380-1-real-time-physics-engine",
    "1794503833197-2-real-time-physics-engine",
    "1794503835530-3-real-time-physics-engine",
    "1794503837746-4-real-time-physics-engine",
    "1794503839753-5-real-time-physics-engine",
    "1794504036160-real-time-physics-engine",
    "1794504039003-1-real-time-physics-engine",
    "1794504041275-2-real-time-physics-engine",
    "1794504043277-3-real-time-physics-engine",
    "1794504058138-5-real-time-physics-engine",
    "1795197298409-cert-foundational-c-with-microsoft",
    "1795291704726-procedural-sand-dunes-unity-urp-shader",
    "1795291706702-1-procedural-sand-dunes-unity-urp-shader",
    "1795291709006-2-procedural-sand-dunes-unity-urp-shader",
    "1795291711177-3-procedural-sand-dunes-unity-urp-shader",
    "1795291713788-4-procedural-sand-dunes-unity-urp-shader"
]);

// hasCopies is true for media uploaded after the admin page started making copies itself.
export function imageVariant(url, width, hasCopies = false) {
    if (typeof url !== "string") return url;
    const match = url.match(/^(.*\/images\/)([^/?#]+)\.(png|jpe?g|webp)$/i);
    if (!match || !(hasCopies || HAS_VARIANTS.has(match[2]))) return url;
    return `${match[1]}thumbs/${match[2]}-${width}.webp`;
}
