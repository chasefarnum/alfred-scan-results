/* ============================================================================
   Alfred — Scan Results concept · working dataset
   Source: research/current-state/scan-results-live-data.md (real staging capture)
   Relabeled Spartan -> DSL per the 2026-06-09 team meeting.
   Every `title` / `plain` string is a human-readable rewrite of the raw Jest
   assertion that the live app currently surfaces (article-writing pass).
   ========================================================================== */

window.SCAN = {
  site: 'discoveryseniorliving.com',
  org: 'Discovery Senior Living',
  scanTime: 'Jun 8, 3:56 PM',
  pagesCrawled: 21,
  // Verdict (per PRD F4.2 — Overall Grade + score + trend)
  grade: 'C',
  score: 68,
  scoreDelta: 5,       // points gained since last scan
  healthyPages: 52,    // % of pages with no issues
  readiness: 64,       // "ready to launch?" %
  // Health score over the last 8 scans (drives the trend chart)
  history: [
    { label: 'Apr 21', score: 54 }, { label: 'Apr 28', score: 57 },
    { label: 'May 5', score: 55 },  { label: 'May 12', score: 60 },
    { label: 'May 19', score: 59 }, { label: 'May 26', score: 63 },
    { label: 'Jun 2', score: 63 },  { label: 'Jun 8', score: 68 },
  ],
  // Headline totals (kept real; demoted in the UI in favour of the verdict)
  totals: {
    problems: 4246,
    fixNow: 1745,
    fixSoon: 2501,
    helpRequests: 3,
  },
};

/* Page Speed — clean, readable (replaces the garbled placeholder panel).
   rating: 'fast' ≤2.5s · 'moderate' 2.5–4.5s · 'slow' >4.5s */
window.PAGESPEED = {
  avg: 3.6,
  pages: [
    { url: '/contact',        seconds: 1.8, rating: 'fast' },
    { url: '/',               seconds: 2.1, rating: 'fast' },
    { url: '/amenities',      seconds: 3.4, rating: 'moderate' },
    { url: '/floor-plans',    seconds: 4.8, rating: 'slow' },
    { url: '/gallery',        seconds: 6.2, rating: 'slow' },
  ],
};

/* Category roll-up — drives the reframe ("N problem types"), the filter chips,
   and the Scan Overview panel.
   Numbers are the real fail / warn / pass counts from the capture. */
window.CATEGORIES = [
  { key: 'accessibility', label: 'Accessibility',        fail: 216,  warn: 0,    pass: 159  },
  { key: 'image-media',   label: 'Images & Media',        fail: 505,  warn: 304,  pass: 841  },
  { key: 'typography',    label: 'Typography & Readability',           fail: 319,  warn: 75,   pass: 281  },
  { key: 'functionality', label: 'Site Functionality',        fail: 240,  warn: 1474, pass: 686  },
  { key: 'content',       label: 'Content & Links',              fail: 180,  warn: 129,  pass: 141  },
  { key: 'error-states',  label: 'Error Handling',         fail: 161,  warn: 0,    pass: 214  },
  { key: 'animation',     label: 'Animations & Motion',            fail: 74,   warn: 28,   pass: 123  },
  { key: 'layout',        label: 'Page Layout',               fail: 30,   warn: 0,    pass: 2970 },
  { key: 'interactive',   label: 'Interactive Elements', fail: 20,   warn: 491,  pass: 164  },
];

/* The issue list — one row per failure *type*, with its page spread.
   severity: 'critical' (Fix Now) | 'moderate' (Fix Soon)
   pages:    how many of DSL's 21 crawled pages the type repeats across.
             (Spreads rescaled from the raw capture to DSL's real 21-page site,
             preserving rank order — so "19 of 21 pages" reads true to Brian.)
   This is the data behind both "Fix these first" and the AG Grid "All Issues".
   `plain` / `recommend` are written for a non-technical reader; `technical`
   is the raw assertion, kept for the collapsed detail block. */
window.ISSUES = [
  {
    id: 'a11y-focus',
    severity: 'critical',
    category: 'accessibility',
    categoryLabel: 'Accessibility',
    title: 'Keyboard focus is invisible',
    pages: 18,
    wcag: 'WCAG 2.1 AA · 2.4.7 Focus Visible',
    plain: 'When someone navigates with the keyboard instead of a mouse, there is no visible outline showing where they are on the page. People who can’t use a mouse get lost and can’t tell which button or link they’re about to activate.',
    technical: 'Proper focus indicators for keyboard navigation. Expected focusable elements to have a visible :focus-visible style; received computed outline-width: 0px on 75 routes.',
    recommend: 'Add a visible focus style (a 2px outline or ring) to every link, button, and form field. One global CSS rule fixes this across all 75 pages at once.',
    screenshot: 'Tab order walks through the main nav with no visible ring on the focused link.',
  },
  {
    id: 'img-alt',
    severity: 'critical',
    category: 'image-media',
    categoryLabel: 'Images & Media',
    title: 'Images have no alt text',
    pages: 19,
    wcag: 'WCAG 2.1 A · 1.1.1 Non-text Content',
    plain: 'Photos and graphics are missing the short text description screen readers rely on. Visitors using assistive tech, and search engines, have no idea what these images show.',
    technical: 'Images expose a non-empty alt attribute. Expected [alt] to be present; received 312 <img> nodes with missing or empty alt across 112 routes.',
    recommend: 'Write a one-line description for each meaningful image. Decorative images should get an empty alt="" so screen readers skip them.',
    screenshot: 'Hero and amenity gallery images flagged; alt attribute absent.',
  },
  {
    id: 'a11y-sr-name',
    severity: 'critical',
    category: 'accessibility',
    categoryLabel: 'Accessibility',
    title: 'Screen readers can’t name the controls',
    pages: 16,
    wcag: 'WCAG 2.1 A · 4.1.2 Name, Role, Value',
    plain: 'Buttons and icons read out as “button, button, button” with no label. A blind visitor can’t tell the menu toggle from the tour-request button.',
    technical: 'Screen readers correctly identify visible UI elements. Expected accessible name to be non-empty; received aria-label / text content empty on 60 routes.',
    recommend: 'Give every icon-only button an aria-label that says what it does (e.g. aria-label="Open menu").',
    screenshot: 'Icon row in the header; each control announces with no name.',
  },
  {
    id: 'a11y-hidden-trap',
    severity: 'critical',
    category: 'accessibility',
    categoryLabel: 'Accessibility',
    title: 'Hidden text traps screen readers',
    pages: 14,
    wcag: 'WCAG 2.1 A · 1.3.2 Meaningful Sequence',
    plain: 'Text that’s hidden visually is still read aloud, and off-screen menus keep keyboard focus. Screen-reader users get stuck reading content that sighted visitors never see.',
    technical: 'No visual traps (hidden text that cannot be read). Expected visually-hidden nodes to also be aria-hidden or removed from tab order; received 52 routes with focusable off-canvas content.',
    recommend: 'Hide off-screen and collapsed content from assistive tech (aria-hidden / display:none) until it’s actually shown.',
    screenshot: 'Collapsed mobile menu retains DOM focus while off-canvas.',
  },
  {
    id: 'a11y-contrast',
    severity: 'critical',
    category: 'accessibility',
    categoryLabel: 'Accessibility',
    title: 'Text is too faint to read',
    pages: 8,
    wcag: 'WCAG 2.1 AA · 1.4.3 Contrast',
    plain: 'Light-grey text on white falls below the minimum contrast ratio. Older visitors, the people this site is for, and anyone in bright light can’t comfortably read it.',
    technical: 'Should not have any WCAG 2.1 AA color contrast violations. Expected ratio ≥ 4.5:1; received 3.1:1 on body copy across 29 routes.',
    recommend: 'Darken secondary text to at least #595959 on white to clear the 4.5:1 ratio.',
    screenshot: 'Caption and footer text measured at 3.1:1 against white.',
  },
  {
    id: 'func-forms',
    severity: 'critical',
    category: 'functionality',
    categoryLabel: 'Site Functionality',
    title: 'A contact form fails to submit',
    pages: 4,
    wcag: null,
    plain: 'The “Schedule a Tour” form returns an error instead of sending. Every lead that fills it out is lost, a direct hit to inquiries.',
    technical: 'Form submission completes successfully. Expected 2xx response; received 500 on POST /tour-request across 14 routes.',
    recommend: 'Fix the form endpoint and add an on-screen success / error message so visitors know what happened.',
    screenshot: 'Tour-request form returns a 500 with no visible error to the user.',
  },
  {
    id: 'func-links',
    severity: 'critical',
    category: 'functionality',
    categoryLabel: 'Site Functionality',
    title: 'Links lead to dead pages',
    pages: 9,
    wcag: null,
    plain: 'Several navigation and footer links point to pages that no longer exist. Visitors hit a “not found” screen and many leave.',
    technical: 'Internal links resolve to a 2xx page. Expected reachable target; received 404 on 47 links across 31 routes.',
    recommend: 'Update or redirect the broken links. Prioritise the ones in the main nav and footer (they appear on every page).',
    screenshot: 'Footer “Floor Plans” link resolves to a 404.',
  },
  {
    id: 'type-size',
    severity: 'moderate',
    category: 'typography',
    categoryLabel: 'Typography & Readability',
    title: 'Body text is too small to read',
    pages: 11,
    wcag: 'WCAG 2.1 AA · 1.4.4 Resize Text',
    plain: 'Paragraph text drops to 12px in places. For a senior-living audience that’s a real barrier; people zoom in or give up.',
    technical: 'Body copy renders at ≥ 16px. Expected font-size ≥ 16px; received 12–14px on 38 routes.',
    recommend: 'Set a 16px minimum for body text and let it scale up, not down.',
    screenshot: 'Amenity descriptions render at 12px.',
  },
  {
    id: 'content-readability',
    severity: 'moderate',
    category: 'content',
    categoryLabel: 'Content & Links',
    title: 'Copy is hard to read',
    pages: 7,
    wcag: null,
    plain: 'Long, dense sentences push the reading level past what most visitors scan comfortably. Key details about care levels get buried.',
    technical: 'Readability score within target band. Expected Flesch ≥ 60; received 41–52 on 22 routes.',
    recommend: 'Break long paragraphs into short ones, use plain words, and front-load the point of each section.',
    screenshot: 'Care-levels page: a 200-word single paragraph.',
  },
  {
    id: 'error-empty',
    severity: 'moderate',
    category: 'error-states',
    categoryLabel: 'Error Handling',
    title: 'Error pages don’t explain what happened',
    pages: 3,
    wcag: null,
    plain: 'When something goes wrong, the visitor sees a blank or generic screen with no way forward. They can’t tell if it’s broken or just empty.',
    technical: 'Error and empty states render a recovery action. Expected a visible message + link; received empty container on 9 routes.',
    recommend: 'Add a short, friendly message and a “back to home” link to every error and empty state.',
    screenshot: 'Search with no results shows a blank panel.',
  },
  {
    id: 'anim-pause',
    severity: 'moderate',
    category: 'animation',
    categoryLabel: 'Animations & Motion',
    title: 'Animation can’t be paused',
    pages: 10,
    wcag: 'WCAG 2.1 AA · 2.3.3 Animation from Interactions',
    plain: 'Auto-playing carousels and motion ignore the visitor’s “reduce motion” setting. For some people that triggers dizziness or nausea.',
    technical: 'Respects prefers-reduced-motion. Expected motion to stop when reduced-motion is set; received continued autoplay on 28 routes.',
    recommend: 'Honour the prefers-reduced-motion setting: pause autoplay and large transitions when it’s on.',
    screenshot: 'Homepage hero carousel autoplays with reduced-motion enabled.',
  },
  {
    id: 'interactive-target',
    severity: 'moderate',
    category: 'interactive',
    categoryLabel: 'Interactive Elements',
    title: 'Tap targets are too small',
    pages: 6,
    wcag: 'WCAG 2.2 AA · 2.5.8 Target Size',
    plain: 'Some buttons and links are too small to tap reliably on a phone. Visitors miss and tap the wrong thing.',
    technical: 'Interactive targets ≥ 24x24px. Expected min target size; received 18px controls on 19 routes.',
    recommend: 'Give buttons and links at least a 24x24px tap area (44px is better on mobile).',
    screenshot: 'Footer social icons measured at 18px.',
  },
  {
    id: 'img-size',
    severity: 'moderate',
    category: 'image-media',
    categoryLabel: 'Images & Media',
    title: 'Images are slow to load',
    pages: 12,
    wcag: null,
    plain: 'Full-resolution photos are served unscaled, so pages load slowly, especially on phones and slower connections.',
    technical: 'Images served at appropriate dimensions. Expected responsive sizing; received 2–5MB originals on 41 routes.',
    recommend: 'Compress and resize images, and serve modern formats (WebP/AVIF) sized to the layout.',
    screenshot: 'Community gallery ships 4MB JPEGs at display width 640px.',
  },
  {
    id: 'layout-shift',
    severity: 'moderate',
    category: 'layout',
    categoryLabel: 'Page Layout',
    title: 'Content jumps while loading',
    pages: 5,
    wcag: null,
    plain: 'Things shift around as the page loads, so visitors tap the wrong element or lose their place mid-read.',
    technical: 'Cumulative Layout Shift within budget. Expected CLS ≤ 0.1; received 0.18–0.27 on 11 routes.',
    recommend: 'Reserve space for images and embeds up front so the layout doesn’t reflow as they load.',
    screenshot: 'Hero image pushes copy down 120px on load.',
  },
];
