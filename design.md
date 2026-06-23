# Design Analysis: AQSkill Replica for iCourse

This document details the design system and visual analysis applied to the iCourse frontend to replicate the AQSkill aesthetic.

## 1. Color Palette

The design uses a vibrant, high-contrast color scheme to create energy and focus.

### Primary Colors
- **Primary Green**: `#10B981` (Tailwind `text-primary-green`, `bg-primary-green`) - Used for primary buttons, active states, and key accents.
- **Primary Hover**: `#059669` - Darker shade for interaction states.
- **Accent Yellow**: `#FACC15` (Tailwind `yellow-400`) - Used for the "Get Started" button and Logo background to draw immediate attention.

### Secondary & Accent Colors
- **Orange**: `#F97316` (Tailwind `orange-500`) - Used for the "No. 1 Leading..." badge and "Content" text emphasis.
- **Purple/Indigo Gradient**: `from-purple-600 to-indigo-700` - Used exclusively for the "Flash Sale" Top Banner to create a sense of urgency and premium feel.
- **Dark Gray**: `#111827` (Tailwind `gray-900`) - Used for the Footer and primary headings for high readability.
- **Light Gray**: `#F9FAFB` (Tailwind `gray-50`) - Used for section backgrounds to provide subtle separation.

## 2. Typography

The typography mixes modern sans-serif for utility with elegant serif for emphasis.

### Font Families
- **Primary (UI & Body)**: `Inter` - Clean, legible, modern. Used for 95% of the site (menus, buttons, body text).
- **Secondary (Emphasis)**: `Playfair Display` - Elegant serif. Used specifically for the "dynamic Content" text in the Hero section to highlight the quality of the courses.

### Scale & Weights
- **Hero Title**: `text-5xl` to `text-7xl` (48px - 72px), `font-bold`. Leading is tight (`leading-[1.1]`) for a punchy headline.
- **Section Headings**: `text-2xl` (24px), `font-bold`.
- **Body Text**: `text-lg` (18px) for hero description, `text-base` (16px) for standard text.
- **Badges/Labels**: `text-xs` or `text-sm`, `font-bold` or `font-medium`.

## 3. Layout & Spacing

The layout follows a standard 12-column grid system with a centered container.

### Container
- **Max Width**: `container mx-auto` (responsive max-width).
- **Padding**: `px-4` (16px) horizontal padding on all viewports to prevent content touching edges.

### Vertical Rhythm
- **Header Height**: `h-20` (80px) - Taller than average to accommodate the search bar and large buttons.
- **Hero Section**: `pt-12 pb-20` - Generous whitespace to frame the hero content.
- **Standard Sections**: `py-16` (64px) - Consistent spacing between content blocks.

### Grids
- **Course Grid**: Responsive layout:
    - Mobile: 1 column
    - Tablet: 2 columns
    - Desktop: 3-4 columns (`lg:grid-cols-4`)
- **Gap**: `gap-8` (32px) - Wide gutters for a clean, uncluttered look.

## 4. Component Analysis

### Top Banner (Flash Sale)
- **Background**: Linear Gradient (Purple -> Indigo).
- **Elements**: Countdown timer (white boxes with dark text), Close button.
- **Z-Index**: Highest (`z-50`) to ensure visibility.

### Header
- **Position**: `sticky top-0` - Stays visible while scrolling.
- **Style**: White background, subtle bottom border (`border-gray-100`).
- **Search Bar**: Centered, `rounded-full`, light gray background (`bg-gray-100`). This is a key design element of AQSkill.
- **"Get Started" Button**: Pill-shaped (`rounded-full`), Yellow background, Black text, Icon on right.

### Hero Section
- **Layout**: Split 50/50 on Desktop. Text Left, Image Right.
- **Badge**: "No. 1 Leading..." pill badge with pulsing dot animation.
- **Typography**: Mixed fonts (Inter + Playfair) and mixed colors (Black + Orange) in the main headline.
- **Visuals**: Collage style image with floating "glassmorphism" cards (Instructors, Students, Rating) to add depth.

### Floating Sidebar (Currency)
- **Position**: Fixed right, vertically centered.
- **Style**: Dark background, white text, small font.
- **Function**: Allows quick currency toggling (visual only for now).

### Course Cards
- **Style**: Minimalist. White background, shadow on hover.
- **Content**: Thumbnail, Title, Price, "View Course" button.

### Footer
- **Style**: Dark theme (`bg-gray-900`, `text-white`).
- **Layout**: 4 Columns (Brand, Quick Links, Support, Newsletter).
- **Newsletter**: Input group with attached button.

## 5. Interactive Elements
- **Hover States**:
    - Buttons darken slightly or lift.
    - Links change color to Primary Green.
    - Cards gain shadow (`hover:shadow-md`).
- **Animations**:
    - Pulse effect on "No. 1" badge.
    - Bounce effect on floating hero badges.
