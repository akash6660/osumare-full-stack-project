# Project report — Osumare real estate landing page and task API

## 1. Requirements and scope

The frontend brief calls for a responsive landing page matching the Figma reference, optimized assets, compatibility with Chrome/Firefox/Safari/Edge, valid HTML/CSS, accessibility and performance. The backend brief calls for Express.js REST CRUD using in-memory task storage, required title/description, appropriate status codes, error handling, local run instructions, API documentation and an approach report. Pagination, sorting, filtering and authentication are optional. This project implements pagination, sorting and filtering; optional authentication is not implemented. The landing page and backend are intentionally separate features in one repository.

## 2. Design implementation

The uploaded archive contained a 1440 × 11634 PNG, a matching Figma-exported Real Estate PDF and a background PNG. These exports provide the visual target and text, even though the editable Figma file was unavailable. The page follows the export: logo/contact header, hero, Real Estate-Focused Digital Mastery, eight services, landscape insights, property conversion, conversion strategies, expertise, peace-of-mind CTA, testimonial, FAQ, contact form and footer. The original illustration/icon regions and original testimonial photo were extracted as individual WebP assets; the background was converted to WebP. No complete page screenshot is used as the webpage. Text and controls remain selectable, accessible HTML. CSS grid, flexbox, fluid widths and breakpoint-specific layouts preserve the desktop design and stack content on smaller devices. The workspace is a separate blue-and-white interface added for demonstrating the API.

The Figma export's repeated FAQ question was replaced by two distinct questions based on its own services/marketing content and the original third question/answer. The incorrect email placeholder (vehicle count) was corrected. Only one testimonial and no video were supplied, so the play control opens a clearly labeled transcript and carousel arrows are disabled; no fabricated testimonials. Direct social profile links and blog/career URLs were not supplied, so social links point to platform homepages (WhatsApp uses the supplied phone number) and blog/career go to the official website. The original headline typography is approximated with system font fallbacks; no original font files were available. The supplied export's automotive and pharma wording is preserved. The landing page contact form records a demo inquiry in memory rather than sending mail. The extra workspace link is in the footer. These differences, plus export crops/spacing approximations, prevent a pixel-perfect guarantee. Company claims and testimonial copy are reproduced from the supplied design, not independently verified.

## 3. Architecture

Browser → Express server → shared API dispatcher → task/inquiry stores. Express serves static assets and parses JSON with a 32 KiB limit. API logic is independent of the HTTP adapter, allowing deterministic testing without installing Express in restricted environments. A second Node HTTP adapter is a dependency-free local preview; Express remains the assignment server. The frontend calls relative endpoints, so no CORS setup is necessary. No database or mail service is required.

## 4. Algorithms and rationale

A task is a plain object with a UUID and timestamps. The array is appropriate for a small assignment and implements the specified in-memory storage. Creation validates the input then appends, amortized O(1) excluding input processing. Fetch/update/delete locate a UUID by linear scan, O(n); delete also shifts the remaining array, O(n). Validation occurs before replacing an existing record to avoid corrupting valid state. Listing filters with a case-insensitive substring and exact enum matches, O(n) in task count assuming bounded field length. Sorting is O(n log n) worst case; pagination slices the filtered/sorted array in O(k) for page size k. Additional working space is O(n) for the list. The UI requests the complete list for aggregate counters and a paginated list for visible tasks, suitable for a small demo. For production, indexed storage and aggregate endpoints would scale better.

Inquiry validation checks required fields, basic email syntax, and phone digit count. Responses return only an ID and receipt message. The store has a 1,000-inquiry cap. Data is not persistent and is not returned through public read routes. There is no authentication, rate limiter or durable storage, so this is not production-ready and real personal data should not be entered.

## 5. Accessibility and performance

Semantic landmarks and heading hierarchy; a skip link; labeled inputs; required fields and error/status regions; keyboard-visible focus; native disclosure widgets and dialogs; reduced-motion preference; alt text for meaningful illustrations and empty alt for decorative icons. WebP images are stored locally with dimensions, lazy loading below the fold, and no third-party runtime JavaScript or web-font download. Formal WCAG validation, HTML/CSS conformance tooling and full browser matrix are still required. No accessibility certification is claimed.

## 6. Verification performed

- Five Node unit tests passed: CRUD, invalid fields, ordering/filtering/pagination, missing IDs and invalid updates, inquiry validation/privacy.
- HTTP contract passed on the dependency-free preview server: static files, empty collection, valid/invalid JSON, CRUD, pagination/filter, missing IDs, inquiry submission and invalid requests.
- Chromium isolated rendering with local HTTP bridge: all image assets loaded, 1440/1024/768/390/320 px landing widths and 1440/768/390/320 px workspace widths had no horizontal overflow. Contact form, FAQ, transcript dialog, task create/edit/complete/filter/delete passed with no JavaScript errors.
- Direct Chromium navigation to localhost was blocked by the environment. Isolated rendering inlined the same HTML/CSS/assets and executed the same frontend scripts; fetch was bridged to the running local preview HTTP server. This validates the UI and shared backend logic but is not a substitute for direct browser testing of the Express adapter.
- Express could not be installed because the package registry was unavailable (DNS resolution failed). The Express contract test is included but not executed here. Run `npm install`, `npm run test:express`, and test the site in Chrome, Edge, Firefox and Safari before using it.
- Exact font/spacing fidelity, HTML/CSS validators and a formal WCAG audit remain unverified. Postman collection provided but not executed in Postman.

## 7. Local run and submission

Run `npm install` and `npm start`; see README and API documentation. The assignment requests a GitHub link and report. Both assignment documents explicitly reject AI-copied code. This project is AI-assisted reference material; follow the employer's instructions and independently implement and test your own solution. No GitHub upload, deployment or email submission was performed.
