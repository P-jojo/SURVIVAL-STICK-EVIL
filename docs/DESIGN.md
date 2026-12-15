# Subject 09: design and technical specification

## Creative direction
A discarded experimental subject wakes with 28 health and 35 shield, collects limited supplies, discovers that the roaming subjects are previous versions of himself, and redirects a containment laser to escape. The visual language combines damp industrial green, narrow clinical bays, blood trails, cold emissive fixtures and thin silhouettes. One unit is one meter; X east/west, Y up, progression along negative Z.

## Implemented vertical slice
WebGL physically based standard materials, procedural low-poly figures, limb animation, fog, dust, over-shoulder and first-person cameras, mouse aiming, movement collision, chase enemies, directional melee/ranged attacks, limited ammunition, healing, shield absorption/regeneration, death reset, item pickups, 32-slot draggable inventory, archive text, four-state mirror puzzle and escape objective. Sound is synthesized feedback. Lighting uses hemisphere and local point lights; it is not real-time GI.

## Level blueprint and asset placement
Footprint: 12 × 72 m; walls at X ±6, ceiling Y=4, floor Y=0, end walls Z=6 and -66. Chambers follow a 12 m pitch. Passage width 3.4 m, collision clearance 2.8 m. Wall modules have thickness 0.3 m. Furnishing bays occupy X ±4; the central aisle supports navigation and sight lines.

```text
              X -6        0        +6
Z   6         ┌─────────────────────┐
    0         │ bed     CHAIR   bed │ Awakening
   -6         ├────────  ───────────┤
  -12         │ bed    syringe     │ Medical
  -18         ├────────  ───────────┤
  -24         │ pistol  enemy ammo │ Cache
  -30         ├────────  ───────────┤
  -36         │ enemy    archive   │ Research
  -42         ├────────  ───────────┤
  -48         │ enemy       hazard │ Chemicals
  -54         ├────────  mirror ───┤
  -60         │       GATE         │ Exit
  -66         └────────────────────┘
```

Fixtures repeat at (0,3.75,Z), Z=3-6n; point lights at Y=3.3. Pillars repeat at X ±5.7. Beds use 1.5 × 0.8 × 2.6 m bodies. Chair is 0.8 m wide. Mirror center is (2,1.5,-53). Supplies are at (2,.5,-10), (-2,.5,-21), (3,.5,-25); archive (2,.5,-34). Enemy spawns: (-2,0,-24), (2,0,-34), (-2,0,-49). Gate: (0,1.75,-60), width 3.3 m.

## Asset specification and production backlog
| Asset | Prototype | Production target |
|---|---|---|
| Subject | Icosahedral head, cylindrical body and limbs | 800–1,200 triangles; subject.blend + subject.fbx, full IK, facial blendshapes |
| Enemies | Recolored procedural figures | Three silhouettes, separate locomotion and attack rigs |
| Equipment | Pipe and backpack geometry | Shield, backpack opening, pistol meshes, wear textures |
| Environment | Parametric boxes, signs, fixtures | 1×1 m tile library, 2/4 m walls, LODs, tunnels and catwalks |
| Animation | Sine limb swing, hit tilt, enemy collapse | Root motion, limp, crouch, roll, injury reactions, ragdoll |
| Audio | Oscillator cues | HRTF sources, occlusion, reverb zones and recorded ambience |

No .blend or .fbx files are supplied; procedural geometry is the current source asset. There is no cloth, liquid simulation, real IK, streamed level, destructive floor, gamepad/mobile control or full cover system. These require separate production work.

## UI mockup and spatial specification
Current implementation uses accessible HTML overlays, rather than world-space meshes. Layout: health and shield top left, objective offset right, inventory top right, central reticle, contextual prompt below center, area and ammunition bottom corners.

```text
[S/E  FACILITY]                                 [INVENTORY I]
 HEALTH  [Objective]
 SHIELD                   +
                    [E INTERACT]
 AREA                 CONTROLS                       AMMO

Inventory: 8 columns × 4 rows, 64 px slots, draggable text items.
```

Production world-space UI proposal: parent HUD to camera at Z=-1; bars at (-.55,.25,-1), scale (.015,.1,1); backpack at (.55,.3,-1), scale .06; inventory plane (0,0,-.8), size 1.2 × .65 m; object prompts 0.3 m above pickup centers. Four quick-use slots and mesh tooltips remain backlog.

## Gameplay and combat
Health maximum 100. Syringe heals 45. Shield maximum 50, regains 2.5/s after six seconds out of combat (continuous prototype equivalent of 5 per two seconds). Enemy damage 16 every 1.4 seconds within 1.5 m. Pipe damage 25, reach 2.2 m; pistol damage 35, reach 18 m, ammunition pickups 12. Attack cooldown .5 s. Walking 2.2 m/s, sprint 4, dash 5. Collision uses expanded axis-aligned footprints. Attacks use distance and direction cones; wall occlusion, capsule traces and ballistic simulation remain necessary improvements.

```mermaid
flowchart LR
 Input --> Cooldown --> RangeAndDirection --> Hit
 Hit --> ShieldAbsorption --> RemainingHealthDamage --> DeathCheck
 DeathCheck -->|zero| Checkpoint
 DeathCheck -->|alive| Continue
```

```mermaid
stateDiagram-v2
 [*] --> Idle
 Idle --> Walk: WASD
 Walk --> Sprint: Shift
 Walk --> Idle: release
 Idle --> Attack: click
 Walk --> Attack: click
 Attack --> Idle: cooldown
 Idle --> Dead: health zero
 Dead --> Idle: checkpoint reset
```

## Rendering and shaders
Current renderer uses ACES tone mapping, exponential fog and standard PBR materials. Blood markings are flat colored geometry, not decals. Advanced shader targets below are reference snippets, not integrated or validated shaders:

```glsl
// Water fragment contribution: shallow ripples with Fresnel reflection tint.
float ripple = sin(worldPos.x * 12.0 + time) * cos(worldPos.z * 9.0 - time);
vec3 N = normalize(normal + vec3(ripple * .04, 0., ripple * .04));
float fresnel = pow(1. - max(dot(N, viewDir), 0.), 5.);
vec3 water = mix(vec3(.015,.045,.05), reflectionColor, fresnel);
// Blood overlay: use an authored mask and roughness channel in production.
vec3 blood = mix(baseColor, vec3(.12,.008,.015), bloodMask);
// Emergency illumination multiplier; apply to emissive radiance.
float flicker = .65 + .35 * step(.15, sin(time * 2.1) * sin(time * 13.));
```

Production lighting requires measured exposure, shadow budgets, baked bounce or GI, ray-marched fog, bloom, depth of field, grain and color grading. These are not represented as completed features.

## Positional audio plan
Chair heartbeat at (0,1,2); emergency speaker (0,3,-3); medical dripping (-4,2,-12); server hum (4,1,-36); gas hiss (4,1,-47); exit wind (0,2,-64). HRTF attenuation: reference distance 1 m, maximum 18 m. Concrete rooms use short reflections; tunnels use long tails. Current sounds are nonspatial synthetic event cues.

## Validation and budgets
Automated rules cover shield-first damage, lethal clamping, obstacle collision, doorway clearance and puzzle rotation. Production build validates imports/bundling. A browser and GPU performance pass is required before claiming 60 FPS desktop or 30 FPS mobile. Target budgets: under 1,500 draw calls, texture memory below 1 GB, interactive loading within five seconds. Current slice uses procedural primitives and tiny canvas sign textures, but these targets have not been benchmarked.

## Playtesting and iteration
Collect consented gameplay recordings, deaths, ammunition use and completion times. Sample player X/Z once per second into anonymous heatmaps; instrumentation is planned, not installed. Tune traversal speed, detection radius, reach, pickups and hazard damage using completion rates. First tests: doorway navigation, cursor capture/release, low-health readability, enemy avoidance, laser interaction and escape.

## Community and future content
Publish short 3D showcase videos with the prototype limitations visible. VR would require controller interactions, comfort locomotion and stereo performance work. A later level editor should export schema-validated modular placements; mod support should restrict scripts and untrusted resources. Neither is currently implemented.
