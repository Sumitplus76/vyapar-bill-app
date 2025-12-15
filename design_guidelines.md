# Design Guidelines: Vyapar-Style Billing Software

## Design Approach
**Selected Approach:** Design System - Material Design 3  
**Justification:** Enterprise billing software requires consistent, proven patterns for data-dense interfaces, forms, and reports. Material Design provides excellent components for tables, cards, and responsive layouts essential for business applications.

## Typography System

**Primary Font:** Inter (Google Fonts) - clean, professional, excellent readability  
**Secondary Font:** Roboto (for data tables and numbers)

**Hierarchy:**
- App Title/Logo: 24px, Semi-bold
- Page Headers: 28px, Bold
- Section Titles: 20px, Semi-bold
- Card Headers: 18px, Medium
- Body Text: 16px, Regular
- Table Headers: 14px, Semi-bold (uppercase, letter-spacing: 0.5px)
- Table Data: 15px, Regular
- Labels/Captions: 13px, Medium
- Button Text: 15px, Medium

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, and 8 consistently
- Component padding: p-4 or p-6
- Section gaps: gap-6 or gap-8
- Card spacing: p-6
- Form field spacing: space-y-4
- Table cell padding: p-4

**Application Structure:**
```
[Sidebar - Fixed 280px] [Main Content Area - flex-1]
```

**Sidebar Navigation:**
- Fixed width: 280px
- Logo area: h-16, p-4
- Navigation items: p-4, rounded-lg, with icons (20px) + text
- Active state: Distinct background treatment
- Logout button: Bottom of sidebar, p-4

**Main Content Layout:**
- Container: max-w-7xl, mx-auto, p-8
- Responsive: p-4 on mobile, p-6 on tablet, p-8 on desktop
- Header area: mb-8 with page title and action buttons

## Component Library

### Dashboard Cards (Statistics)
- Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-4, gap-6
- Card structure: p-6, rounded-xl, shadow-sm
- Icon container: w-12 h-12, rounded-lg (top-left)
- Value: 32px, Bold
- Label: 14px, Medium, opacity-70
- Trend indicator: Small arrow icon + percentage

### Data Tables
- Container: rounded-lg, shadow-sm, overflow-hidden
- Header: p-4, border-b
- Row: p-4, border-b, hover effect
- Action buttons: Small icons (16px) in row
- Pagination: Centered below table
- Empty state: Centered message with icon

### Forms (Add/Edit Products, Customers)
- Modal overlay: Full-screen dimmed backdrop
- Modal container: max-w-2xl, rounded-xl, shadow-xl
- Form layout: Two-column grid on desktop (grid-cols-2 gap-4)
- Input fields: h-11, px-4, rounded-lg, border
- Labels: Above inputs, mb-2, 14px, Medium
- Required indicator: Red asterisk
- Action buttons: Bottom-right, gap-3

### Invoice Interface
- Two-panel layout: Product selection (left 60%) + Cart summary (right 40%)
- Product search: Prominent search bar with live filtering
- Product cards: Grid display, clickable
- Cart items: List with quantity controls (+/-)
- Calculation breakdown: Right panel showing subtotal, CGST, SGST, total
- Preview/Print button: Prominent CTA

### Printable Invoice Template
- A4 dimensions: Standard business invoice layout
- Header: Shop logo + details (left), Invoice # + date (right)
- Customer details: Box/card treatment
- Items table: Clean bordered table
- Footer: Terms & conditions, signature area
- GST breakdown: Clear calculation section

### Navigation Items
Use **Heroicons** (outline style) for all icons:
- Dashboard: ChartBarIcon
- Products: CubeIcon
- Customers: UsersIcon
- Invoices: DocumentTextIcon
- Reports: DocumentChartBarIcon
- Settings: CogIcon

### Buttons
**Primary Action:** px-6, py-3, rounded-lg, Medium weight, with icon (optional)
**Secondary Action:** px-6, py-3, rounded-lg, border, Medium weight
**Icon Button:** w-10 h-10, rounded-lg, centered icon
**Destructive:** Same sizing as primary with warning treatment

### Charts (Dashboard)
- Library: Use Chart.js via CDN
- Container: p-6, rounded-xl, shadow-sm
- Height: h-80 for main charts
- Line chart for sales trends
- Bar chart for product-wise sales

### Mobile Responsiveness
- Sidebar: Collapsible hamburger menu on mobile (<768px)
- Tables: Horizontal scroll container on mobile
- Forms: Single column on mobile
- Dashboard cards: Single column stack on mobile
- Invoice: Stacked panels on mobile

### Settings Page
- Tab navigation: Horizontal tabs for sections
- Form sections: Well-spaced, grouped logically
- Logo upload: Image preview + upload button
- Shop preview card: Shows how details appear on invoice

### Empty States
- Centered layout with icon (48px)
- Message: 18px, Medium
- Action button: "Add [Entity]" CTA below

### Loading States
- Skeleton screens for tables
- Spinner for async actions
- Progress indicators for reports generation

## Authentication
- Centered login card: max-w-md
- Clean, minimal design
- Logo at top
- Input fields: Email/Username + Password
- "Remember me" checkbox
- Login button: Full-width

## Accessibility
- Focus states: 2px offset ring on all interactive elements
- Form validation: Clear error messages below fields in distinct treatment
- Skip to content link for keyboard users
- Proper heading hierarchy throughout
- ARIA labels on icon-only buttons

## Performance Considerations
- Lazy load reports and charts
- Paginate large tables (20 items per page)
- Debounce search inputs
- Cache frequently accessed data

## Hindi/English Mixed Labels
- Primary actions: English ("Add Product", "Create Invoice")
- Supporting text: Hindi where appropriate ("ग्राहक विवरण" for Customer Details)
- Numbers/Currency: Always use ₹ symbol
- Date format: DD/MM/YYYY (Indian standard)

This design system creates a professional, efficient billing software interface optimized for Indian small business workflows while maintaining visual consistency and usability across all modules.