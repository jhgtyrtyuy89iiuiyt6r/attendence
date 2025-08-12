# Attendance Calculator

## Overview

This is a client-side web application that calculates safe bunks (absences) for students based on a 75% attendance requirement. The app allows students to input their current attendance data for multiple subjects and automatically calculates how many classes they can safely miss while maintaining the required attendance percentage. Built with vanilla HTML, CSS, and JavaScript, it provides a clean, dark-themed interface with real-time calculations and form validation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Single Page Application (SPA)**: Built entirely with vanilla web technologies (HTML5, CSS3, JavaScript ES6+)
- **Component-Based Structure**: Uses a JavaScript class-based architecture with `AttendanceCalculator` as the main controller
- **Responsive Design**: CSS Grid and Flexbox layout with mobile-first approach
- **Dark Theme UI**: Modern dark interface using CSS custom properties for consistent theming

### Data Management
- **Client-Side Storage**: All data is managed in-memory using JavaScript arrays and objects
- **No Persistence**: Data is lost on page refresh (purely session-based)
- **Real-Time Calculations**: Immediate updates when users modify attendance data

### User Interface Design
- **Form-Based Input**: Single form for adding subjects with attendance data
- **Dynamic Display**: Real-time updates of safe bunks calculations
- **Validation System**: Input validation for attendance ratios and numerical constraints
- **Icon Integration**: Font Awesome icons for enhanced visual experience

### Business Logic
- **Attendance Calculation**: Implements 75% attendance requirement logic
- **Safe Bunks Algorithm**: Calculates maximum allowable absences while maintaining required percentage
- **Input Validation**: Ensures attended classes don't exceed conducted classes

## External Dependencies

### CDN Libraries
- **Font Awesome 6.0.0**: Icon library for UI enhancement
  - Used for: Form icons, navigation elements, and visual indicators
  - Source: `cdnjs.cloudflare.com`

### Browser APIs
- **DOM API**: For dynamic content manipulation and event handling
- **Form API**: For input validation and form submission handling
- **CSS Grid/Flexbox**: For responsive layout without external frameworks

### No Backend Dependencies
- No server-side components
- No database connections
- No external API integrations
- No authentication systems
- Fully self-contained client-side application