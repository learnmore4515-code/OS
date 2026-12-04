# Leo Pisha Design System

**Positioning:** Contemporary technical consultancy for business automation and systems engineering.

## Visual direction

A confident, editorial B2B identity. The site should feel engineered, calm and considered rather than like a generic AI startup template.

- Charcoal foundations, warm off-white surfaces and restrained blue accents.
- Manrope headings and Inter body text.
- Clear typographic hierarchy, generous spacing and precise alignment.
- Use diagrams to explain workflow architecture, not decorative AI imagery.
- Motion should clarify hierarchy or guide attention. The page must remain complete and readable without animation.
- Avoid purple gradients, robot imagery, excessive glassmorphism, fake dashboards, fake metrics and decorative complexity.

## Global tokens

### Color palette

| Role | Hex | CSS variable |
|---|---|---|
| Primary | `#111A22` | `--color-primary` |
| On primary | `#F5F4F0` | `--color-on-primary` |
| Secondary | `#202C36` | `--color-secondary` |
| On secondary | `#F5F4F0` | `--color-on-secondary` |
| Accent | `#6F9FBE` | `--color-accent` |
| Accent soft | `#A9C8DC` | `--color-accent-soft` |
| On accent | `#101A22` | `--color-on-accent` |
| Background | `#F4F3EF` | `--color-background` |
| Foreground | `#17212A` | `--color-foreground` |
| Card | `#FBFAF7` | `--color-card` |
| Muted | `#E8ECEE` | `--color-muted` |
| Muted foreground | `#58636C` | `--color-muted-foreground` |
| Border | `#D7DEE2` | `--color-border` |
| Soft border | `#E7EBED` | `--color-border-soft` |

Do not introduce a second accent palette without a design reason. Blue is an accent, not a fill for every component.

### Typography

- **Headings:** Manrope, sans-serif.
- **Body:** Inter, sans-serif.
- Use medium-to-bold weights and tight but readable heading line-height.
- Avoid decorative serif typography. This is a technical consultancy, not a luxury lifestyle brand.

### Spacing and shape

- Use a consistent 4px/8px spacing rhythm.
- Prefer generous section spacing and readable line lengths.
- Cards use restrained borders, subtle shadows and consistent radii.
- Avoid excessive nested cards or glass panels.

## Component guidance

### Buttons
- Primary action: blue accent with dark readable text.
- Secondary action: quiet outline or text link.
- Keep labels specific to the next action.
- Preserve visible focus states and disabled states.

### Cards
- Use cards only when they group related information.
- Prefer simple surfaces and clear headings over decorative effects.
- Do not use card grids to imitate a SaaS dashboard.

### Diagrams
- Explain the operational sequence: trigger → orchestration → execution.
- Show human review, exception handling and execution visibility where relevant.
- Label conceptual diagrams as illustrative. Never imply a diagram is a deployed client system unless it is.

## Page principles

1. Lead with the business operation and the problem, not AI terminology.
2. Explain the engineering behind the service: triggers, orchestration, integrations, persistence, retries, exception handling and monitoring.
3. Make human oversight clear where decisions are sensitive or uncertain.
4. Distinguish service capabilities, conceptual examples, technical demonstrations and verified client deployments.
5. Never invent testimonials, metrics, clients, certifications, implementation timelines or guaranteed ROI.
6. Do not add a contact form, booking flow or integration unless it is connected and tested.
7. Keep existing indexed URLs and useful content unless a redirect and migration plan are explicit.

## Motion and accessibility

- Respect `prefers-reduced-motion`.
- Avoid scroll-jacking, parallax-heavy sections and layout-shifting hover effects.
- Maintain readable contrast and visible keyboard focus.
- Test layouts at 375px, 768px, 1024px and 1440px.
- Ensure fixed navigation does not obscure page content.

## Anti-patterns

- Generic AI gradients, robot heads and stock AI illustrations.
- Fake software interfaces or invented product screenshots.
- Fake client logos, testimonials, results or performance numbers.
- Decorative motion that delays reading or interaction.
- Repeating the same CTA after every section.
- Keyword stuffing or pages created only to target near-duplicate search terms.

## Pre-delivery checklist

- [ ] Responsive at 375px, 768px, 1024px and 1440px.
- [ ] No horizontal overflow.
- [ ] Contrast and focus states are accessible.
- [ ] Reduced-motion preference is respected.
- [ ] Every link and CTA has a valid destination.
- [ ] No placeholder contact or social links.
- [ ] No unsupported claims or fabricated proof.
- [ ] Page is understandable without animation.
- [ ] Existing routes, canonicals and sitemap entries are preserved unless intentionally migrated.
