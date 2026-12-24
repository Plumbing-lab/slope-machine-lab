# Instructional & Interface Design

## 1. Learning Design

- **Audience:** plumbing apprentices who can read a tape measure. No earlier drainage lesson needed.
- **Progression:** set the grade, compare pipe sizes, add a belly, shut off the water, then answer a practice question.
- **Mental model:** water stands wherever the pipe downstream is higher. Total drop can be right while one section is wrong.

### Five-minute demonstration

1. Start at 30 ft of 3 in pipe at 1/4 in per ft. Ask for the drop before pointing to it (7 1/2 in).
2. Choose 1/8 in per ft. Switch between 3 in and 4 in pipe and ask why the message changes.
3. Return to 1/4 in per ft and add a 1/2 in belly. It still drains, but the slope is not uniform.
4. Raise the belly to 2 1/2 in. Tap **Close-up**, then **Water on** to shut the water off. About 1 3/8 in stays behind.
5. Ask what total drop alone would have told an inspector.

## 2. Visual Conventions

- Black background with copper and flame blue rim light, shared by the Plumbing Lab series.
- Copper marks controls and the cut edge of the pipe. Blue is always water.
- Length is drawn 8 times shorter than height. The page says so.

## 3. Interactive UX Specification

| Input | Unit | Default | Range |
| :--- | :--- | :--- | :--- |
| Pipe size | in, Schedule 40 PVC | 3 | 2, 3, 4 |
| Pipe length | ft | 30 | 5 to 40, step 1 |
| Slope | in per ft | 1/4 | 0 to 1/2, step 1/16 |
| Belly | in | 0 | 0 to 4, step 1/8 |

- **Outputs:** total drop and standing water to 1/16 in, flow speed to 0.1 ft/s.
- **Messages:** grade too low, approval needed, uneven slope, standing water, blocked pipe. Each cites its section.
- **Shareable state:** `?d=3&l=30&s=0.25&b=2` sets size, length, slope and belly.

## 4. Accessibility & Theming

- Dark theme only, because the 3D view depends on the black background.
- Works at phone width. The 3D view stays pinned while the controls scroll.
- Every control works from the keyboard. Results and messages are text, not only 3D.
- With reduced motion turned on, changes are instant and the water does not animate.
